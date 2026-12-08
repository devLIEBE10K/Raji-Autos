import crypto from 'node:crypto';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { nowIso, resolveWritableDir, store } from './store.ts';

const UPLOADS_DIR = resolveWritableDir('uploads');

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function ensureUniqueSlug(baseName: string, excludeId?: number): string {
  const base = slugify(baseName) || 'vehicle';
  const vehicles = store.getData().vehicles;
  let candidate = base;
  let counter = 2;
  while (vehicles.some((v) => v.slug === candidate && v.id !== excludeId)) {
    candidate = `${base}-${counter++}`;
  }
  return candidate;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

interface TokenPayload {
  sub: string;
  username: string;
  role: string;
  ver: number;
  jti: string;
  exp: number;
}

const revokedTokenIds = new Set<string>();

function signToken(payload: Omit<TokenPayload, 'jti' | 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    jti: crypto.randomUUID(),
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (revokedTokenIds.has(parsed.jti)) {
      return null;
    }
    if (parsed.sub !== 'env-admin') {
      const user = store.getData().admin_users.find((u) => u.id === Number(parsed.sub));
      if (!user || user.token_version !== parsed.ver) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getResendConfig(): { apiKey: string; fromEmail: string; toEmail: string } {
  const site = store.getData().site_settings;
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const fromEmail =
    (process.env.RESEND_FROM_EMAIL || '').trim() || 'RAJI AUTOS <onboarding@resend.dev>';
  const toEmail =
    (process.env.RESEND_TO_EMAIL || '').trim() ||
    (typeof site.contact_email === 'string' && site.contact_email.trim()) ||
    'concierge@rajiautos.com';
  return { apiKey, fromEmail, toEmail };
}

async function sendViaResend(params: {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<{ dispatched: boolean; id?: string; error?: string }> {
  const { apiKey, fromEmail, toEmail } = getResendConfig();
  if (!apiKey) {
    return { dispatched: false, error: 'RESEND_API_KEY is not configured.' };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: params.replyTo || undefined,
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
      signal: AbortSignal.timeout(8000),
    });

    const data = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!response.ok) {
      return {
        dispatched: false,
        error: data.message || `Resend API responded with HTTP ${response.status}`,
      };
    }
    return { dispatched: true, id: data.id };
  } catch (err: any) {
    return { dispatched: false, error: err?.message || 'Resend request failed.' };
  }
}

interface AuthenticatedRequest extends Request {
  adminUser?: {
    id: string;
    username: string;
    role: string;
    jti: string;
  };
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminUser = {
    id: payload.sub,
    username: payload.username,
    role: payload.role,
    jti: payload.jti,
  };
  next();
}

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeExt = ALLOWED_EXT.has(ext) ? ext : '.jpg';
      cb(null, `${crypto.randomUUID()}${safeExt}`);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 12,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_MIME.has(file.mimetype) && ALLOWED_EXT.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP, and AVIF vehicle photographs are permitted.'));
    }
  },
});

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Normalize Netlify Functions base paths (/.netlify/functions/api/* -> /api/*)
  app.use((req, _res, next) => {
    if (req.url.startsWith('/.netlify/functions/api')) {
      const rest = req.url.slice('/.netlify/functions/api'.length) || '/';
      if (rest.startsWith('/uploads/')) {
        req.url = rest;
      } else if (rest.startsWith('/api/')) {
        req.url = rest;
      } else {
        req.url = `/api${rest.startsWith('/') ? rest : `/${rest}`}`;
      }
    }
    next();
  });

  app.use('/uploads', express.static(UPLOADS_DIR));

  // ==================== PUBLIC API ROUTES ====================

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: nowIso() });
  });

  app.get('/api/site', (_req, res) => {
    const data = store.getData();
    const testimonials = [...data.testimonials]
      .filter((t) => t.is_published)
      .sort((a, b) => b.id - a.id);
    const services = [...data.services].sort(
      (a, b) => a.sort_order - b.sort_order || a.id - b.id
    );
    res.json({
      content: data.site_settings,
      testimonials,
      services,
    });
  });

  app.get('/api/vehicles', (req, res) => {
    const {
      search = '',
      brand = '',
      model = '',
      bodyType = '',
      transmission = '',
      fuelType = '',
      status = '',
      minYear = '',
      maxYear = '',
      minPrice = '',
      maxPrice = '',
      featured = '',
      newArrival = '',
      sort = 'newest',
    } = req.query as Record<string, string>;

    let list = [...store.getData().vehicles];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.exterior_color.toLowerCase().includes(q)
      );
    }
    if (brand && brand !== 'All') list = list.filter((v) => v.brand === brand);
    if (model && model !== 'All') list = list.filter((v) => v.model === model);
    if (bodyType && bodyType !== 'All') list = list.filter((v) => v.body_type === bodyType);
    if (transmission && transmission !== 'All') {
      list = list.filter((v) => v.transmission === transmission);
    }
    if (fuelType && fuelType !== 'All') list = list.filter((v) => v.fuel_type === fuelType);
    if (status && status !== 'All') list = list.filter((v) => v.status === status);
    if (minYear && !Number.isNaN(Number(minYear))) {
      list = list.filter((v) => v.year >= Number(minYear));
    }
    if (maxYear && !Number.isNaN(Number(maxYear))) {
      list = list.filter((v) => v.year <= Number(maxYear));
    }
    if (minPrice && !Number.isNaN(Number(minPrice))) {
      list = list.filter((v) => v.price >= Number(minPrice));
    }
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      list = list.filter((v) => v.price <= Number(maxPrice));
    }
    if (featured === 'true') list = list.filter((v) => v.is_featured);
    if (newArrival === 'true') list = list.filter((v) => v.is_new_arrival);

    list.sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      if (sort === 'popular') return b.popularity - a.popularity || b.id - a.id;
      if (sort === 'year_desc') return b.year - a.year || b.id - a.id;
      return b.created_at.localeCompare(a.created_at) || b.id - a.id;
    });

    res.json({ vehicles: list });
  });

  app.get('/api/vehicles/:slug', (req, res) => {
    const { slug } = req.params;
    const all = store.getData().vehicles;
    const numericId = Number.isNaN(Number(slug)) ? -1 : Number(slug);
    const vehicle = all.find((v) => v.slug === slug || v.id === numericId);
    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }

    const similar = all
      .filter((v) => v.id !== vehicle.id && v.status !== 'sold')
      .sort((a, b) => {
        const bodyDiff = Number(b.body_type === vehicle.body_type) - Number(a.body_type === vehicle.body_type);
        if (bodyDiff !== 0) return bodyDiff;
        const brandDiff = Number(b.brand === vehicle.brand) - Number(a.brand === vehicle.brand);
        if (brandDiff !== 0) return brandDiff;
        return b.popularity - a.popularity;
      })
      .slice(0, 3);

    res.json({ vehicle, similar });
  });

  app.post('/api/enquiries', async (req, res) => {
    const { vehicle_id, customer_name, customer_email, customer_phone, enquiry_type, message } =
      req.body ?? {};

    if (
      typeof customer_name !== 'string' ||
      customer_name.trim().length < 2 ||
      typeof customer_email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email.trim()) ||
      typeof customer_phone !== 'string' ||
      customer_phone.trim().length < 6 ||
      typeof message !== 'string' ||
      message.trim().length < 5
    ) {
      res.status(400).json({ error: 'Please complete all required fields with valid contact details.' });
      return;
    }

    const data = store.getData();
    let resolvedVehicleId: number | null = null;
    let resolvedVehicleName: string | null = null;

    if (vehicle_id !== undefined && vehicle_id !== null && vehicle_id !== '') {
      const v = data.vehicles.find((item) => item.id === Number(vehicle_id));
      if (v) {
        resolvedVehicleId = v.id;
        resolvedVehicleName = v.name;
        v.popularity += 1;
      }
    }

    const validTypes = new Set(['purchase', 'financing', 'trade-in', 'sourcing', 'general']);
    const safeType = validTypes.has(String(enquiry_type)) ? String(enquiry_type) : 'general';
    const cleanName = customer_name.trim().slice(0, 120);
    const cleanEmail = customer_email.trim().slice(0, 160);
    const cleanPhone = customer_phone.trim().slice(0, 40);
    const cleanMessage = message.trim().slice(0, 2000);
    const t = nowIso();
    const id = store.nextId('enquiries');

    data.enquiries.unshift({
      id,
      vehicle_id: resolvedVehicleId,
      vehicle_name: resolvedVehicleName,
      customer_name: cleanName,
      customer_email: cleanEmail,
      customer_phone: cleanPhone,
      enquiry_type: safeType,
      message: cleanMessage,
      status: 'pending',
      admin_notes: '',
      created_at: t,
      updated_at: t,
    });
    store.save();

    store.logActivity(
      cleanName.slice(0, 60),
      'Submitted enquiry',
      'enquiry',
      resolvedVehicleName || safeType
    );

    const subjectLabel = resolvedVehicleName ? `${resolvedVehicleName} (${safeType})` : safeType;
    const resendResult = await sendViaResend({
      subject: `[RAJI AUTOS] New Client Enquiry — ${subjectLabel}`,
      replyTo: cleanEmail,
      text: `New RAJI AUTOS Enquiry\n\nClient: ${cleanName}\nEmail: ${cleanEmail}\nPhone: ${cleanPhone}\nFocus: ${safeType}\nVehicle: ${
        resolvedVehicleName || 'General Showroom Enquiry'
      }\n\nMessage:\n${cleanMessage}`,
      html: `
        <div style="font-family:Arial,sans-serif;background:#09090B;color:#FFFFFF;padding:32px;">
          <div style="max-width:600px;margin:0 auto;background:#111114;border:1px solid #27272A;padding:28px;">
            <p style="color:#B6FF2E;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px;">RAJI AUTOS · Client Enquiry</p>
            <h2 style="margin:0 0 20px;font-size:22px;color:#FFFFFF;">${escapeHtml(subjectLabel)}</h2>
            <table style="width:100%;border-collapse:collapse;font-size:13px;color:#D4D4D8;">
              <tr><td style="padding:6px 0;color:#A1A1AA;">Client Name</td><td style="padding:6px 0;color:#FFFFFF;font-weight:bold;">${escapeHtml(cleanName)}</td></tr>
              <tr><td style="padding:6px 0;color:#A1A1AA;">Email</td><td style="padding:6px 0;color:#FFFFFF;">${escapeHtml(cleanEmail)}</td></tr>
              <tr><td style="padding:6px 0;color:#A1A1AA;">Phone</td><td style="padding:6px 0;color:#FFFFFF;">${escapeHtml(cleanPhone)}</td></tr>
              <tr><td style="padding:6px 0;color:#A1A1AA;">Vehicle</td><td style="padding:6px 0;color:#B6FF2E;">${escapeHtml(resolvedVehicleName || 'General Showroom')}</td></tr>
            </table>
            <div style="margin-top:20px;padding:16px;background:#09090B;border:1px solid #27272A;font-size:14px;line-height:1.6;color:#E4E4E7;">
              ${escapeHtml(cleanMessage).replace(/\n/g, '<br/>')}
            </div>
          </div>
        </div>
      `,
    });

    if (resendResult.dispatched) {
      store.logActivity('Resend', 'Dispatched enquiry email', 'email', cleanEmail);
    }

    res.status(201).json({
      id,
      emailDispatched: resendResult.dispatched,
      message: 'Your enquiry has been received by the Raji Autos concierge team.',
    });
  });

  app.post('/api/newsletter', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const data = store.getData();
    const existing = data.newsletter_subscribers.find((s) => s.email === email);
    if (!existing) {
      data.newsletter_subscribers.push({
        id: store.nextId('newsletter_subscribers'),
        email,
        created_at: nowIso(),
      });
      store.save();
      await sendViaResend({
        subject: '[RAJI AUTOS] New Private Allocation Subscriber',
        replyTo: email,
        text: `A new subscriber joined RAJI AUTOS private allocation alerts: ${email}`,
        html: `<p>New private allocation subscriber: <strong>${escapeHtml(email)}</strong></p>`,
      });
    }
    res.status(201).json({ message: 'Subscribed to Raji Autos private allocation alerts.' });
  });

  // ==================== ADMIN AUTH ROUTES ====================

  app.get('/api/admin/auth/status', (_req, res) => {
    const adminCount = store.getData().admin_users.length;
    const envPasscodeActive = Boolean(
      process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
    );
    res.json({
      needsSetup: adminCount === 0 && !envPasscodeActive,
      envPasscodeActive,
    });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const envPasscodeActive = Boolean(
      process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
    );
    if (envPasscodeActive) {
      res.status(403).json({ error: 'Environment administrator passcode is already configured.' });
      return;
    }

    const data = store.getData();
    if (data.admin_users.length > 0) {
      res.status(403).json({ error: 'Administrator account has already been claimed.' });
      return;
    }

    const { username, email, password } = req.body ?? {};
    if (
      typeof username !== 'string' ||
      username.trim().length < 3 ||
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== 'string' ||
      password.length < 8
    ) {
      res.status(400).json({
        error: 'Provide a valid username (min 3 chars), email address, and password (min 8 chars).',
      });
      return;
    }

    const t = nowIso();
    const id = store.nextId('admin_users');
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    data.admin_users.push({
      id,
      username: cleanUsername,
      email: cleanEmail,
      password_hash: hashPassword(password),
      role: 'admin',
      token_version: 1,
      created_at: t,
      updated_at: t,
    });
    store.save();

    const token = signToken({
      sub: String(id),
      username: cleanUsername,
      role: 'admin',
      ver: 1,
    });

    store.logActivity(cleanUsername, 'Initialized administrator account', 'auth', cleanUsername);

    res.status(201).json({
      token,
      user: { id: String(id), username: cleanUsername, email: cleanEmail, role: 'admin' },
    });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const { identifier = '', password = '' } = req.body ?? {};
    if (typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Credentials are required.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass && envPass.length > 0) {
      const a = Buffer.from(password, 'utf8');
      const b = Buffer.from(envPass, 'utf8');
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        const displayUser =
          typeof identifier === 'string' && identifier.trim() ? identifier.trim() : 'Director';
        const token = signToken({
          sub: 'env-admin',
          username: displayUser,
          role: 'admin',
          ver: 1,
        });
        store.logActivity('Director', 'Signed in via environment passcode', 'auth', 'Admin Session');
        res.json({
          token,
          user: {
            id: 'env-admin',
            username: displayUser,
            email: 'concierge@rajiautos.com',
            role: 'admin',
          },
        });
        return;
      }
    }

    const cleanIdentifier = typeof identifier === 'string' ? identifier.trim() : '';
    const user = store
      .getData()
      .admin_users.find(
        (u) => u.username === cleanIdentifier || u.email === cleanIdentifier.toLowerCase()
      );

    if (!user || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const token = signToken({
      sub: String(user.id),
      username: user.username,
      role: user.role,
      ver: user.token_version,
    });

    store.logActivity(user.username, 'Signed into dashboard', 'auth', user.username);

    res.json({
      token,
      user: {
        id: String(user.id),
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  });

  app.get('/api/admin/auth/me', requireAdmin, (req: AuthenticatedRequest, res) => {
    if (req.adminUser?.id === 'env-admin') {
      res.json({
        user: {
          id: 'env-admin',
          username: req.adminUser.username,
          email: 'concierge@rajiautos.com',
          role: 'admin',
        },
      });
      return;
    }
    const user = store
      .getData()
      .admin_users.find((u) => u.id === Number(req.adminUser?.id));
    if (!user) {
      res.status(401).json({ error: 'Account not found.' });
      return;
    }
    res.json({
      user: {
        id: String(user.id),
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  });

  app.post('/api/admin/auth/logout', requireAdmin, (req: AuthenticatedRequest, res) => {
    if (req.adminUser) {
      revokedTokenIds.add(req.adminUser.jti);
      store.logActivity(
        req.adminUser.username,
        'Signed out of dashboard',
        'auth',
        req.adminUser.username
      );
    }
    res.json({ message: 'Signed out successfully.' });
  });

  app.put('/api/admin/auth/credentials', requireAdmin, (req: AuthenticatedRequest, res) => {
    if (req.adminUser?.id === 'env-admin') {
      res.status(400).json({
        error:
          'Credentials are managed by ADMIN_PASSCODE environment secret. Update it in Settings -> Secrets.',
      });
      return;
    }

    const { currentPassword, newUsername, newEmail, newPassword } = req.body ?? {};
    const user = store
      .getData()
      .admin_users.find((u) => u.id === Number(req.adminUser?.id));

    if (!user || typeof currentPassword !== 'string' || !verifyPassword(currentPassword, user.password_hash)) {
      res.status(401).json({ error: 'Current password verification failed.' });
      return;
    }

    if (typeof newUsername === 'string' && newUsername.trim().length >= 3) {
      user.username = newUsername.trim();
    }
    if (typeof newEmail === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      user.email = newEmail.trim().toLowerCase();
    }
    if (typeof newPassword === 'string' && newPassword.length > 0) {
      if (newPassword.length < 8) {
        res.status(400).json({ error: 'New password must be at least 8 characters.' });
        return;
      }
      user.password_hash = hashPassword(newPassword);
      user.token_version += 1;
    }
    user.updated_at = nowIso();
    store.save();

    const freshToken = signToken({
      sub: String(user.id),
      username: user.username,
      role: user.role,
      ver: user.token_version,
    });

    store.logActivity(user.username, 'Updated administrator credentials', 'auth', user.username);

    res.json({
      token: freshToken,
      user: { id: String(user.id), username: user.username, email: user.email, role: user.role },
      message: 'Administrator credentials updated.',
    });
  });

  // ==================== ADMIN PROTECTED ROUTES ====================

  app.get('/api/admin/stats', requireAdmin, (_req, res) => {
    const data = store.getData();
    const vehicles = data.vehicles;
    const enquiries = data.enquiries;

    const totalVehicles = vehicles.length;
    const availableVehicles = vehicles.filter((v) => v.status === 'available').length;
    const reservedVehicles = vehicles.filter((v) => v.status === 'reserved').length;
    const soldVehicles = vehicles.filter((v) => v.status === 'sold').length;
    const featuredCount = vehicles.filter((v) => v.is_featured).length;
    const portfolioValue = vehicles
      .filter((v) => v.status !== 'sold')
      .reduce((sum, v) => sum + Number(v.price || 0), 0);

    const pendingEnquiries = enquiries.filter((e) => e.status === 'pending').length;
    const contactedEnquiries = enquiries.filter((e) => e.status === 'contacted').length;
    const completedEnquiries = enquiries.filter((e) => e.status === 'completed').length;

    const bodyMap = new Map<string, { count: number; value: number }>();
    for (const v of vehicles) {
      const cur = bodyMap.get(v.body_type) || { count: 0, value: 0 };
      cur.count += 1;
      cur.value += Number(v.price || 0);
      bodyMap.set(v.body_type, cur);
    }

    res.json({
      totalVehicles,
      availableVehicles,
      reservedVehicles,
      soldVehicles,
      pendingEnquiries,
      totalEnquiries: enquiries.length,
      featuredCount,
      portfolioValue,
      byBodyType: Array.from(bodyMap.entries()).map(([name, info]) => ({
        name,
        count: info.count,
        value: info.value,
      })),
      byStatus: [
        { name: 'Available', count: availableVehicles },
        { name: 'Reserved', count: reservedVehicles },
        { name: 'Sold', count: soldVehicles },
      ],
      enquiriesByStatus: [
        { name: 'Pending', count: pendingEnquiries },
        { name: 'Contacted', count: contactedEnquiries },
        { name: 'Completed', count: completedEnquiries },
      ],
      recentActivity: data.activity_logs.slice(0, 12),
    });
  });

  app.get('/api/admin/activity', requireAdmin, (_req, res) => {
    res.json({ logs: store.getData().activity_logs.slice(0, 100) });
  });

  app.get('/api/admin/resend/status', requireAdmin, (_req, res) => {
    const cfg = getResendConfig();
    res.json({
      configured: Boolean(cfg.apiKey),
      fromEmail: cfg.fromEmail,
      toEmail: cfg.toEmail,
    });
  });

  app.post('/api/admin/resend/test', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const result = await sendViaResend({
      subject: '[RAJI AUTOS] Resend Connector Verification',
      text: 'This is a verification email confirming that the RAJI AUTOS Resend connector is active.',
      html: '<div style="font-family:Arial,sans-serif;padding:24px;background:#09090B;color:#FFF;"><h3 style="color:#B6FF2E;margin-top:0;">RAJI AUTOS</h3><p>Your Resend email connector is verified and dispatching enquiry notifications.</p></div>',
    });

    if (!result.dispatched) {
      res.status(400).json({ error: result.error || 'Failed to send test email via Resend.' });
      return;
    }

    store.logActivity(
      req.adminUser?.username || 'Admin',
      'Verified Resend connector',
      'email',
      result.id || 'test'
    );
    res.json({ message: `Test email dispatched via Resend (ID: ${result.id || 'sent'}).` });
  });

  app.post('/api/admin/upload', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    upload.array('images', 12)(req, res, (err: any) => {
      if (err) {
        res.status(400).json({ error: err.message || 'Image upload failed.' });
        return;
      }
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        res.status(400).json({ error: 'No image files were uploaded.' });
        return;
      }
      const urls = files.map((f) => `/uploads/${f.filename}`);
      store.logActivity(
        req.adminUser?.username || 'Admin',
        `Uploaded ${files.length} vehicle photo(s)`,
        'media',
        urls[0]
      );
      res.status(201).json({ urls });
    });
  });

  app.post('/api/admin/vehicles', requireAdmin, (req: AuthenticatedRequest, res) => {
    const b = req.body ?? {};
    if (!b.name || !b.brand || !b.model || !b.year || b.price === undefined) {
      res.status(400).json({ error: 'Name, brand, model, year, and price are required.' });
      return;
    }

    const data = store.getData();
    const id = store.nextId('vehicles');
    const slug = ensureUniqueSlug(`${b.year}-${b.name}`);
    const t = nowIso();
    const vehicle = {
      id,
      slug,
      name: String(b.name).trim(),
      brand: String(b.brand).trim(),
      model: String(b.model).trim(),
      year: Number(b.year),
      price: Number(b.price),
      mileage: Number(b.mileage || 0),
      transmission: String(b.transmission || 'Automatic').trim(),
      fuel_type: String(b.fuel_type || 'Petrol').trim(),
      body_type: String(b.body_type || 'Coupe').trim(),
      condition: String(b.condition || 'Certified Pre-Owned').trim(),
      exterior_color: String(b.exterior_color || 'Obsidian Black').trim(),
      interior_color: String(b.interior_color || 'Black Leather').trim(),
      engine: String(b.engine || 'Twin-Turbo V8').trim(),
      horsepower: Number(b.horsepower || 500),
      drivetrain: String(b.drivetrain || 'All-Wheel Drive').trim(),
      vin: String(b.vin || `RAJI${Date.now().toString().slice(-8)}`).trim(),
      status: (['available', 'reserved', 'sold'].includes(b.status) ? b.status : 'available') as
        | 'available'
        | 'reserved'
        | 'sold',
      is_featured: Boolean(b.is_featured),
      is_new_arrival: Boolean(b.is_new_arrival),
      popularity: Number(b.popularity || 50),
      description: String(b.description || '').trim(),
      features: Array.isArray(b.features) ? b.features.map(String) : [],
      images: Array.isArray(b.images) ? b.images.map(String) : [],
      created_at: t,
      updated_at: t,
    };

    data.vehicles.unshift(vehicle);
    store.save();
    store.logActivity(req.adminUser?.username || 'Admin', 'Added vehicle', 'vehicle', vehicle.name);
    res.status(201).json({ vehicle });
  });

  app.put('/api/admin/vehicles/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const vehicle = store.getData().vehicles.find((v) => v.id === id);
    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }

    const b = req.body ?? {};
    const nextName = b.name !== undefined ? String(b.name).trim() : vehicle.name;
    const nextYear = b.year !== undefined ? Number(b.year) : vehicle.year;
    if (b.name !== undefined || b.year !== undefined) {
      vehicle.slug = ensureUniqueSlug(`${nextYear}-${nextName}`, id);
    }

    vehicle.name = nextName;
    vehicle.year = nextYear;
    if (b.brand !== undefined) vehicle.brand = String(b.brand).trim();
    if (b.model !== undefined) vehicle.model = String(b.model).trim();
    if (b.price !== undefined) vehicle.price = Number(b.price);
    if (b.mileage !== undefined) vehicle.mileage = Number(b.mileage);
    if (b.transmission !== undefined) vehicle.transmission = String(b.transmission).trim();
    if (b.fuel_type !== undefined) vehicle.fuel_type = String(b.fuel_type).trim();
    if (b.body_type !== undefined) vehicle.body_type = String(b.body_type).trim();
    if (b.condition !== undefined) vehicle.condition = String(b.condition).trim();
    if (b.exterior_color !== undefined) vehicle.exterior_color = String(b.exterior_color).trim();
    if (b.interior_color !== undefined) vehicle.interior_color = String(b.interior_color).trim();
    if (b.engine !== undefined) vehicle.engine = String(b.engine).trim();
    if (b.horsepower !== undefined) vehicle.horsepower = Number(b.horsepower);
    if (b.drivetrain !== undefined) vehicle.drivetrain = String(b.drivetrain).trim();
    if (b.vin !== undefined) vehicle.vin = String(b.vin).trim();
    if (['available', 'reserved', 'sold'].includes(b.status)) vehicle.status = b.status;
    if (b.is_featured !== undefined) vehicle.is_featured = Boolean(b.is_featured);
    if (b.is_new_arrival !== undefined) vehicle.is_new_arrival = Boolean(b.is_new_arrival);
    if (b.description !== undefined) vehicle.description = String(b.description).trim();
    if (Array.isArray(b.features)) vehicle.features = b.features.map(String);
    if (Array.isArray(b.images)) vehicle.images = b.images.map(String);
    vehicle.updated_at = nowIso();

    store.save();
    store.logActivity(req.adminUser?.username || 'Admin', 'Updated vehicle', 'vehicle', vehicle.name);
    res.json({ vehicle });
  });

  app.delete('/api/admin/vehicles/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const data = store.getData();
    const index = data.vehicles.findIndex((v) => v.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }
    const [removed] = data.vehicles.splice(index, 1);
    store.save();
    store.logActivity(
      req.adminUser?.username || 'Admin',
      'Deleted vehicle listing',
      'vehicle',
      removed.name
    );
    res.json({ message: 'Vehicle deleted.' });
  });

  app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
    res.json({ enquiries: [...store.getData().enquiries].sort((a, b) => b.id - a.id) });
  });

  app.put('/api/admin/enquiries/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const enquiry = store.getData().enquiries.find((e) => e.id === id);
    if (!enquiry) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    const { status, admin_notes } = req.body ?? {};
    if (['pending', 'contacted', 'completed'].includes(status)) {
      enquiry.status = status;
    }
    if (admin_notes !== undefined) {
      enquiry.admin_notes = String(admin_notes);
    }
    enquiry.updated_at = nowIso();
    store.save();

    store.logActivity(
      req.adminUser?.username || 'Admin',
      `Marked enquiry as ${enquiry.status}`,
      'enquiry',
      enquiry.customer_name
    );
    res.json({ enquiry });
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const data = store.getData();
    const index = data.enquiries.findIndex((e) => e.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    const [removed] = data.enquiries.splice(index, 1);
    store.save();
    store.logActivity(
      req.adminUser?.username || 'Admin',
      'Deleted enquiry',
      'enquiry',
      removed.customer_name
    );
    res.json({ message: 'Enquiry deleted.' });
  });

  app.put('/api/admin/site-content', requireAdmin, (req: AuthenticatedRequest, res) => {
    const updates = req.body ?? {};
    const site = store.getData().site_settings;
    const allowedKeys = new Set([
      'hero_headline',
      'hero_subheadline',
      'hero_primary_cta',
      'hero_secondary_cta',
      'hero_image',
      'promo_active',
      'promo_text',
      'promo_link_label',
      'promo_link_url',
      'intro_eyebrow',
      'intro_title',
      'intro_body',
      'intro_image',
      'cta_headline',
      'cta_subheadline',
      'contact_address',
      'contact_city',
      'contact_phone',
      'contact_whatsapp',
      'contact_email',
      'hours_weekday',
      'hours_saturday',
      'hours_sunday',
      'social_instagram',
      'social_youtube',
      'social_linkedin',
      'social_x',
    ]);

    for (const [k, v] of Object.entries(updates)) {
      if (allowedKeys.has(k)) {
        site[k] = v;
      }
    }
    store.save();
    store.logActivity(
      req.adminUser?.username || 'Admin',
      'Updated website content',
      'cms',
      'Homepage & Contact'
    );
    res.json({ content: site });
  });

  app.get('/api/admin/testimonials', requireAdmin, (_req, res) => {
    res.json({ testimonials: [...store.getData().testimonials].sort((a, b) => b.id - a.id) });
  });

  app.post('/api/admin/testimonials', requireAdmin, (req: AuthenticatedRequest, res) => {
    const { client_name, client_role, vehicle_purchased, quote, rating = 5, is_published = true } =
      req.body ?? {};
    if (!client_name || !quote) {
      res.status(400).json({ error: 'Client name and testimonial quote are required.' });
      return;
    }
    const testimonial = {
      id: store.nextId('testimonials'),
      client_name: String(client_name).trim(),
      client_role: String(client_role || 'Private Client').trim(),
      vehicle_purchased: String(vehicle_purchased || '').trim(),
      quote: String(quote).trim(),
      rating: Math.min(5, Math.max(1, Number(rating || 5))),
      is_published: Boolean(is_published),
      created_at: nowIso(),
    };
    store.getData().testimonials.unshift(testimonial);
    store.save();
    store.logActivity(
      req.adminUser?.username || 'Admin',
      'Added testimonial',
      'cms',
      testimonial.client_name
    );
    res.status(201).json({ testimonial });
  });

  app.put('/api/admin/testimonials/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const testimonial = store.getData().testimonials.find((t) => t.id === id);
    if (!testimonial) {
      res.status(404).json({ error: 'Testimonial not found.' });
      return;
    }
    const b = req.body ?? {};
    if (b.client_name !== undefined) testimonial.client_name = String(b.client_name).trim();
    if (b.client_role !== undefined) testimonial.client_role = String(b.client_role).trim();
    if (b.vehicle_purchased !== undefined) {
      testimonial.vehicle_purchased = String(b.vehicle_purchased).trim();
    }
    if (b.quote !== undefined) testimonial.quote = String(b.quote).trim();
    if (b.rating !== undefined) testimonial.rating = Number(b.rating);
    if (b.is_published !== undefined) testimonial.is_published = Boolean(b.is_published);
    store.save();
    res.json({ testimonial });
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const data = store.getData();
    data.testimonials = data.testimonials.filter((t) => t.id !== id);
    store.save();
    store.logActivity(req.adminUser?.username || 'Admin', 'Deleted testimonial', 'cms', `ID ${id}`);
    res.json({ message: 'Testimonial deleted.' });
  });

  app.put('/api/admin/services/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const service = store.getData().services.find((s) => s.id === id);
    if (!service) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const b = req.body ?? {};
    if (b.title !== undefined) service.title = String(b.title).trim();
    if (b.subtitle !== undefined) service.subtitle = String(b.subtitle).trim();
    if (b.description !== undefined) service.description = String(b.description).trim();
    if (Array.isArray(b.deliverables)) service.deliverables = b.deliverables.map(String);
    store.save();
    store.logActivity(req.adminUser?.username || 'Admin', 'Updated service', 'cms', service.title);
    res.json({ service });
  });

  return app;
}

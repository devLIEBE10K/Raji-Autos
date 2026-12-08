import {
  FALLBACK_SERVICES,
  FALLBACK_SITE_CONTENT,
  FALLBACK_TESTIMONIALS,
  FALLBACK_VEHICLES,
} from '../data/fallbackData';
import {
  ActivityLog,
  AdminStats,
  DealershipService,
  Enquiry,
  SiteContent,
  Testimonial,
  Vehicle,
} from '../types';

export interface VehicleFilters {
  search?: string;
  brand?: string;
  model?: string;
  bodyType?: string;
  transmission?: string;
  fuelType?: string;
  status?: string;
  minYear?: string;
  maxYear?: string;
  minPrice?: string;
  maxPrice?: string;
  featured?: boolean;
  newArrival?: boolean;
  sort?: string;
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

function filterFallbackVehicles(filters: VehicleFilters): Vehicle[] {
  let list = [...FALLBACK_VEHICLES];
  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.exterior_color.toLowerCase().includes(q)
    );
  }
  if (filters.brand && filters.brand !== 'All') {
    list = list.filter((v) => v.brand === filters.brand);
  }
  if (filters.model && filters.model !== 'All') {
    list = list.filter((v) => v.model === filters.model);
  }
  if (filters.bodyType && filters.bodyType !== 'All') {
    list = list.filter((v) => v.body_type === filters.bodyType);
  }
  if (filters.transmission && filters.transmission !== 'All') {
    list = list.filter((v) => v.transmission === filters.transmission);
  }
  if (filters.fuelType && filters.fuelType !== 'All') {
    list = list.filter((v) => v.fuel_type === filters.fuelType);
  }
  if (filters.status && filters.status !== 'All') {
    list = list.filter((v) => v.status === filters.status);
  }
  if (filters.minYear && !Number.isNaN(Number(filters.minYear))) {
    list = list.filter((v) => v.year >= Number(filters.minYear));
  }
  if (filters.maxYear && !Number.isNaN(Number(filters.maxYear))) {
    list = list.filter((v) => v.year <= Number(filters.maxYear));
  }
  if (filters.minPrice && !Number.isNaN(Number(filters.minPrice))) {
    list = list.filter((v) => v.price >= Number(filters.minPrice));
  }
  if (filters.maxPrice && !Number.isNaN(Number(filters.maxPrice))) {
    list = list.filter((v) => v.price <= Number(filters.maxPrice));
  }
  if (filters.featured) list = list.filter((v) => v.is_featured);
  if (filters.newArrival) list = list.filter((v) => v.is_new_arrival);

  const sort = filters.sort || 'newest';
  list.sort((a, b) => {
    if (sort === 'price_asc') return a.price - b.price;
    if (sort === 'price_desc') return b.price - a.price;
    if (sort === 'popular') return b.popularity - a.popularity || b.id - a.id;
    if (sort === 'year_desc') return b.year - a.year || b.id - a.id;
    return b.created_at.localeCompare(a.created_at) || b.id - a.id;
  });

  return list;
}

async function handleJson<T>(res: Response): Promise<T> {
  if (!isJsonResponse(res)) {
    throw new Error(`API endpoint unavailable (${res.status})`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

export function isSafeUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/') || url.startsWith('#')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function fetchSiteData(): Promise<{
  content: SiteContent;
  testimonials: Testimonial[];
  services: DealershipService[];
}> {
  try {
    const res = await fetch('/api/site');
    if (res.ok && isJsonResponse(res)) {
      const data = await res.json();
      if (data && data.content) {
        return data;
      }
    }
  } catch {
    // Fallback to embedded showroom dataset if API is unreachable
  }
  return {
    content: FALLBACK_SITE_CONTENT,
    testimonials: FALLBACK_TESTIMONIALS,
    services: FALLBACK_SERVICES,
  };
}

export async function fetchVehicles(filters: VehicleFilters = {}): Promise<Vehicle[]> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== '' && v !== 'All' && v !== false) {
      params.set(k, String(v));
    }
  });
  const query = params.toString();
  try {
    const res = await fetch(`/api/vehicles${query ? `?${query}` : ''}`);
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as { vehicles?: Vehicle[] };
      if (Array.isArray(data.vehicles)) {
        return data.vehicles;
      }
    }
  } catch {
    // Fallback to embedded showroom catalogue if API is unreachable
  }
  return filterFallbackVehicles(filters);
}

export async function fetchVehicleBySlug(
  slug: string
): Promise<{ vehicle: Vehicle; similar: Vehicle[] }> {
  try {
    const res = await fetch(`/api/vehicles/${encodeURIComponent(slug)}`);
    if (isJsonResponse(res)) {
      return handleJson(res);
    }
  } catch (err) {
    if (err instanceof Error && !err.message.includes('API endpoint unavailable')) {
      throw err;
    }
  }

  const numericId = Number.isNaN(Number(slug)) ? -1 : Number(slug);
  const vehicle = FALLBACK_VEHICLES.find((v) => v.slug === slug || v.id === numericId);
  if (!vehicle) {
    throw new Error('Vehicle not found.');
  }
  const similar = FALLBACK_VEHICLES.filter(
    (v) => v.id !== vehicle.id && v.status !== 'sold'
  ).slice(0, 3);
  return { vehicle, similar };
}

export async function submitEnquiry(payload: {
  vehicle_id?: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  enquiry_type: string;
  message: string;
}): Promise<{ id: number; message: string }> {
  const res = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function subscribeNewsletter(email: string): Promise<{ message: string }> {
  const res = await fetch('/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return handleJson(res);
}

// ==================== ADMIN API ====================

function authHeaders(token: string, json = true): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
}

export async function getAdminAuthStatus(): Promise<{
  needsSetup: boolean;
  envPasscodeActive: boolean;
}> {
  const res = await fetch('/api/admin/auth/status');
  return handleJson(res);
}

export async function setupAdminAccount(payload: {
  username: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: { id: string; username: string; email: string; role: string } }> {
  const res = await fetch('/api/admin/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function loginAdmin(payload: {
  identifier: string;
  password: string;
}): Promise<{ token: string; user: { id: string; username: string; email: string; role: string } }> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: authHeaders(token, false),
  });
}

export async function updateAdminCredentials(
  token: string,
  payload: {
    currentPassword: string;
    newUsername?: string;
    newEmail?: string;
    newPassword?: string;
  }
): Promise<{
  token: string;
  user: { id: string; username: string; email: string; role: string };
  message: string;
}> {
  const res = await fetch('/api/admin/auth/credentials', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function fetchAdminStats(token: string): Promise<AdminStats> {
  const res = await fetch('/api/admin/stats', { headers: authHeaders(token, false) });
  return handleJson(res);
}

export async function fetchAdminActivity(token: string): Promise<ActivityLog[]> {
  const res = await fetch('/api/admin/activity', { headers: authHeaders(token, false) });
  const data = await handleJson<{ logs: ActivityLog[] }>(res);
  return data.logs;
}

export async function uploadVehicleImages(token: string, files: File[]): Promise<string[]> {
  const form = new FormData();
  for (const file of files) {
    form.append('images', file);
  }
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: authHeaders(token, false),
    body: form,
  });
  const data = await handleJson<{ urls: string[] }>(res);
  return data.urls;
}

export async function createVehicle(token: string, payload: Partial<Vehicle>): Promise<Vehicle> {
  const res = await fetch('/api/admin/vehicles', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ vehicle: Vehicle }>(res);
  return data.vehicle;
}

export async function updateVehicle(
  token: string,
  id: number,
  payload: Partial<Vehicle>
): Promise<Vehicle> {
  const res = await fetch(`/api/admin/vehicles/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ vehicle: Vehicle }>(res);
  return data.vehicle;
}

export async function deleteVehicle(token: string, id: number): Promise<void> {
  const res = await fetch(`/api/admin/vehicles/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token, false),
  });
  await handleJson(res);
}

export async function fetchAdminEnquiries(token: string): Promise<Enquiry[]> {
  const res = await fetch('/api/admin/enquiries', { headers: authHeaders(token, false) });
  const data = await handleJson<{ enquiries: Enquiry[] }>(res);
  return data.enquiries;
}

export async function updateEnquiry(
  token: string,
  id: number,
  payload: { status?: string; admin_notes?: string }
): Promise<Enquiry> {
  const res = await fetch(`/api/admin/enquiries/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ enquiry: Enquiry }>(res);
  return data.enquiry;
}

export async function deleteEnquiry(token: string, id: number): Promise<void> {
  const res = await fetch(`/api/admin/enquiries/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token, false),
  });
  await handleJson(res);
}

export async function updateSiteContent(
  token: string,
  payload: Partial<SiteContent>
): Promise<SiteContent> {
  const res = await fetch('/api/admin/site-content', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ content: SiteContent }>(res);
  return data.content;
}

export async function fetchAdminTestimonials(token: string): Promise<Testimonial[]> {
  const res = await fetch('/api/admin/testimonials', { headers: authHeaders(token, false) });
  const data = await handleJson<{ testimonials: Testimonial[] }>(res);
  return data.testimonials;
}

export async function createTestimonial(
  token: string,
  payload: Partial<Testimonial>
): Promise<Testimonial> {
  const res = await fetch('/api/admin/testimonials', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ testimonial: Testimonial }>(res);
  return data.testimonial;
}

export async function updateTestimonial(
  token: string,
  id: number,
  payload: Partial<Testimonial>
): Promise<Testimonial> {
  const res = await fetch(`/api/admin/testimonials/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ testimonial: Testimonial }>(res);
  return data.testimonial;
}

export async function deleteTestimonial(token: string, id: number): Promise<void> {
  const res = await fetch(`/api/admin/testimonials/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token, false),
  });
  await handleJson(res);
}

export async function updateService(
  token: string,
  id: number,
  payload: Partial<DealershipService>
): Promise<DealershipService> {
  const res = await fetch(`/api/admin/services/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ service: DealershipService }>(res);
  return data.service;
}

export async function getResendStatus(token: string): Promise<{
  configured: boolean;
  fromEmail: string;
  toEmail: string;
}> {
  const res = await fetch('/api/admin/resend/status', { headers: authHeaders(token, false) });
  return handleJson(res);
}

export async function sendResendTestEmail(token: string): Promise<{ message: string }> {
  const res = await fetch('/api/admin/resend/test', {
    method: 'POST',
    headers: authHeaders(token, false),
  });
  return handleJson(res);
}


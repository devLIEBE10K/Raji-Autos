import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface VehicleRecord {
  id: number;
  slug: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  transmission: string;
  fuel_type: string;
  body_type: string;
  condition: string;
  exterior_color: string;
  interior_color: string;
  engine: string;
  horsepower: number;
  drivetrain: string;
  vin: string;
  status: 'available' | 'reserved' | 'sold';
  is_featured: boolean;
  is_new_arrival: boolean;
  popularity: number;
  description: string;
  features: string[];
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface EnquiryRecord {
  id: number;
  vehicle_id: number | null;
  vehicle_name: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  enquiry_type: string;
  message: string;
  status: 'pending' | 'contacted' | 'completed';
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface TestimonialRecord {
  id: number;
  client_name: string;
  client_role: string;
  vehicle_purchased: string;
  quote: string;
  rating: number;
  is_published: boolean;
  created_at: string;
}

export interface ServiceRecord {
  id: number;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  sort_order: number;
}

export interface AdminUserRecord {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: string;
  token_version: number;
  created_at: string;
  updated_at: string;
}

export interface ActivityLogRecord {
  id: number;
  actor: string;
  action: string;
  entity_type: string;
  entity_label: string;
  created_at: string;
}

export interface NewsletterRecord {
  id: number;
  email: string;
  created_at: string;
}

export interface DatabaseState {
  counters: {
    vehicles: number;
    enquiries: number;
    testimonials: number;
    services: number;
    admin_users: number;
    activity_logs: number;
    newsletter_subscribers: number;
  };
  vehicles: VehicleRecord[];
  enquiries: EnquiryRecord[];
  testimonials: TestimonialRecord[];
  services: ServiceRecord[];
  site_settings: Record<string, unknown>;
  newsletter_subscribers: NewsletterRecord[];
  admin_users: AdminUserRecord[];
  activity_logs: ActivityLogRecord[];
}

export function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT
  );
}

export function resolveWritableDir(subDir: string): string {
  if (isServerlessRuntime()) {
    const tmpTarget = path.join(os.tmpdir(), `raji_autos_${subDir}`);
    fs.mkdirSync(tmpTarget, { recursive: true });
    return tmpTarget;
  }
  const localTarget = path.resolve(process.cwd(), subDir);
  try {
    fs.mkdirSync(localTarget, { recursive: true });
    return localTarget;
  } catch {
    const tmpTarget = path.join(os.tmpdir(), `raji_autos_${subDir}`);
    fs.mkdirSync(tmpTarget, { recursive: true });
    return tmpTarget;
  }
}

export function nowIso(): string {
  return new Date().toISOString();
}

function createInitialState(): DatabaseState {
  const t = nowIso();
  return {
    counters: {
      vehicles: 6,
      enquiries: 3,
      testimonials: 3,
      services: 6,
      admin_users: 0,
      activity_logs: 1,
      newsletter_subscribers: 0,
    },
    vehicles: [
      {
        id: 1,
        slug: '2025-aston-martin-dbs-770-ultimate',
        name: 'Aston Martin DBS 770 Ultimate',
        brand: 'Aston Martin',
        model: 'DBS 770 Ultimate',
        year: 2025,
        price: 585000000,
        mileage: 410,
        transmission: '8-Speed ZF Automatic',
        fuel_type: 'Petrol',
        body_type: 'Coupe',
        condition: 'Brand New',
        exterior_color: 'Satin Xenon Obsidian',
        interior_color: 'Onyx Black Semi-Aniline Leather',
        engine: '5.2L Twin-Turbocharged V12',
        horsepower: 759,
        drivetrain: 'Rear-Wheel Drive',
        vin: 'SCFRMFAW8SGL07701',
        status: 'available',
        is_featured: true,
        is_new_arrival: true,
        popularity: 98,
        description:
          'Numbered collector-specification DBS 770 Ultimate finished in Satin Xenon Obsidian over Onyx Black semi-aniline leather with satin carbon fiber twill inlays. Equipped with ceramic matrix braking, 21-inch forged satin black wheels, and Bang & Olufsen BeoSound audio.',
        features: [
          'Carbon Ceramic Braking System',
          '21" Ultimate Forged Satin Black Wheels',
          'Carbon Fiber Louvered Clamshell Bonnet',
          'Bang & Olufsen BeoSound 1000W Audio',
          'Full Satin Twill Carbon Interior Pack',
          'Sports Plus Semi-Aniline Seats',
          'Full Paint Protection Film (PPF)',
        ],
        images: [
          '/src/assets/images/hero_flagship_gt_1796649568519.jpg',
          '/src/assets/images/showroom_interior_gallery_1796649569331.jpg',
        ],
        created_at: t,
        updated_at: t,
      },
      {
        id: 2,
        slug: '2025-porsche-911-gt3-rs-weissach',
        name: 'Porsche 911 GT3 RS Weissach',
        brand: 'Porsche',
        model: '911 GT3 RS',
        year: 2025,
        price: 495000000,
        mileage: 850,
        transmission: '7-Speed PDK',
        fuel_type: 'Petrol',
        body_type: 'Sports Car',
        condition: 'Collector Grade',
        exterior_color: 'Jet Black Metallic',
        interior_color: 'Black Leather & Race-Tex',
        engine: '4.0L Naturally Aspirated Flat-6',
        horsepower: 518,
        drivetrain: 'Rear-Wheel Drive',
        vin: 'WP0AF2A94SS273911',
        status: 'available',
        is_featured: true,
        is_new_arrival: true,
        popularity: 95,
        description:
          'Track-honed Weissach Package 911 GT3 RS featuring active DRS rear wing, forged magnesium center-lock wheels, Porsche Ceramic Composite Brakes (PCCB) with bespoke acid-lime calipers, and front axle lift system. Zero track hours, full single-owner provenance.',
        features: [
          'Weissach Carbon Fiber Package',
          'Porsche Ceramic Composite Brakes (PCCB)',
          '20"/21" Forged Magnesium Center-Lock Wheels',
          'Front Axle Lift System',
          'Carbon Fiber Full Bucket Seats',
          'Chrono Package with Lap Trigger Prep',
          'BOSE Surround Sound System',
        ],
        images: [
          '/src/assets/images/vehicle_porsche_gt3_1796649568689.jpg',
          '/src/assets/images/showroom_interior_gallery_1796649569331.jpg',
        ],
        created_at: t,
        updated_at: t,
      },
      {
        id: 3,
        slug: '2025-range-rover-sv-autobiography-lwb',
        name: 'Range Rover SV LWB',
        brand: 'Land Rover',
        model: 'Range Rover SV',
        year: 2025,
        price: 385000000,
        mileage: 1240,
        transmission: '8-Speed Automatic',
        fuel_type: 'Hybrid',
        body_type: 'SUV',
        condition: 'Certified Pre-Owned',
        exterior_color: 'Carpathian Satin Charcoal',
        interior_color: 'Perlino & Ebony Near-Aniline',
        engine: '4.4L Twin-Turbo V8 Mild Hybrid',
        horsepower: 606,
        drivetrain: 'All-Wheel Drive',
        vin: 'SALKA9E99SA041208',
        status: 'available',
        is_featured: true,
        is_new_arrival: false,
        popularity: 91,
        description:
          'Long-wheelbase SV Signature Suite crafted for effortless executive travel. Features four-seat club configuration with deployable electrically operated club table, ceramic interior finishers, Meridian Signature Reference audio, and active all-wheel steering.',
        features: [
          'SV Signature Suite 4-Seat Lounge',
          'Electrically Deployable Club Table & Chiller',
          'Meridian Signature 1600W Reference Audio',
          '23" Forged Satin Dark Grey Wheels',
          'Electronic Air Suspension with Dynamic Response',
          'Executive Rear Entertainment Displays',
          'Ceramic Controls & Mosaic Marquetry',
        ],
        images: [
          '/src/assets/images/vehicle_range_rover_sv_1796649569706.jpg',
          '/src/assets/images/showroom_interior_gallery_1796649569331.jpg',
        ],
        created_at: t,
        updated_at: t,
      },
      {
        id: 4,
        slug: '2025-mercedes-amg-gt-63-se-performance',
        name: 'Mercedes-AMG GT 63 S E Performance',
        brand: 'Mercedes-AMG',
        model: 'GT 63 S E',
        year: 2025,
        price: 315000000,
        mileage: 620,
        transmission: '9-Speed AMG Speedshift MCT',
        fuel_type: 'Hybrid',
        body_type: 'Sedan',
        condition: 'Brand New',
        exterior_color: 'MANUFAKTUR Moonlight White Magno',
        interior_color: 'Exclusive Nappa Black & Titanium Grey',
        engine: '4.0L Biturbo V8 + Rear E-Motor',
        horsepower: 831,
        drivetrain: '4MATIC+ All-Wheel Drive',
        vin: 'W1K7X8KB9SA098412',
        status: 'available',
        is_featured: true,
        is_new_arrival: true,
        popularity: 89,
        description:
          'Formula 1-derived hybrid super-sedan delivering 831 horsepower and 1,033 lb-ft of torque. Finished in MANUFAKTUR Moonlight White with AMG Night Package II, carbon ceramic composite brakes, active rear-axle steering, and Burmester High-End 3D Surround Sound.',
        features: [
          'AMG High-Performance Carbon Ceramic Brakes',
          'AMG Aerodynamics & Night Package II',
          'Burmester High-End 3D Surround Audio',
          'AMG Performance Exhaust & Ride Control+',
          'Active Rear-Axle Steering',
          'Head-Up Display & MBUX Augmented Reality',
        ],
        images: [
          '/src/assets/images/vehicle_mercedes_amg_gt_1796649568697.jpg',
          '/src/assets/images/showroom_interior_gallery_1796649569331.jpg',
        ],
        created_at: t,
        updated_at: t,
      },
      {
        id: 5,
        slug: '2024-ferrari-roma-coupe',
        name: 'Ferrari Roma',
        brand: 'Ferrari',
        model: 'Roma',
        year: 2024,
        price: 425000000,
        mileage: 2180,
        transmission: '8-Speed F1 Dual-Clutch',
        fuel_type: 'Petrol',
        body_type: 'Exotic',
        condition: 'Certified Pre-Owned',
        exterior_color: 'Grigio Titanio Metallizzato',
        interior_color: 'Nero Full Grain Leather',
        engine: '3.9L Twin-Turbocharged V8',
        horsepower: 612,
        drivetrain: 'Rear-Wheel Drive',
        vin: 'ZFF98RNA0R0301845',
        status: 'reserved',
        is_featured: true,
        is_new_arrival: false,
        popularity: 93,
        description:
          'Timeless Italian grand tourer configured in Grigio Titanio Metallizzato with Scuderia Ferrari shields, Magneride dual-mode suspension, carbon fiber LED steering wheel, passenger display, and full Ferrari 7-Year Genuine Maintenance coverage.',
        features: [
          'Carbon Fiber Driver Zone + LEDs',
          'Magneride Dual-Mode Suspension',
          '20" Forged Matte Grigio Corsa Wheels',
          'Dual-Zone Passenger Display',
          'Surround View 360° Camera System',
          'Apple CarPlay & JBL Professional Audio',
        ],
        images: [
          '/src/assets/images/vehicle_ferrari_roma_1796649569583.jpg',
          '/src/assets/images/showroom_interior_gallery_1796649569331.jpg',
        ],
        created_at: t,
        updated_at: t,
      },
      {
        id: 6,
        slug: '2024-aston-martin-vantage-f1-edition',
        name: 'Aston Martin Vantage F1 Edition',
        brand: 'Aston Martin',
        model: 'Vantage F1',
        year: 2024,
        price: 275000000,
        mileage: 3100,
        transmission: '8-Speed Automatic',
        fuel_type: 'Petrol',
        body_type: 'Sports Car',
        condition: 'Certified Pre-Owned',
        exterior_color: 'Jet Black Satin',
        interior_color: 'Obsidian Black & Lime Contrast Stitch',
        engine: '4.0L Twin-Turbocharged V8',
        horsepower: 527,
        drivetrain: 'Rear-Wheel Drive',
        vin: 'SCFRMFAV4RGL05419',
        status: 'sold',
        is_featured: false,
        is_new_arrival: false,
        popularity: 84,
        description:
          'Previously delivered through Raji Autos Private Acquisition. Track-calibrated F1 Edition featuring aero kit, stiffer chassis mounts, 21-inch satin black diamond-turned wheels, and signature lime contrast stitching.',
        features: [
          'F1 Edition Aero Carbon Splitter & Wing',
          '21" Satin Black Diamond-Turned Wheels',
          'Sports Exhaust System in Matte Black',
          'Alcantara & Semi-Aniline Sports Seats',
        ],
        images: [
          '/src/assets/images/hero_flagship_gt_1796649568519.jpg',
          '/src/assets/images/showroom_interior_gallery_1796649569331.jpg',
        ],
        created_at: t,
        updated_at: t,
      },
    ],
    enquiries: [
      {
        id: 1,
        vehicle_id: 1,
        vehicle_name: 'Aston Martin DBS 770 Ultimate',
        customer_name: 'Julian Mercer',
        customer_email: 'j.mercer@mercerholdings.com',
        customer_phone: '+1 (310) 555-0148',
        enquiry_type: 'purchase',
        message:
          'Interested in private enclosed delivery and confirming full PPF coverage on the front fascia.',
        status: 'pending',
        admin_notes: 'Awaiting client preferred viewing time.',
        created_at: t,
        updated_at: t,
      },
      {
        id: 2,
        vehicle_id: 2,
        vehicle_name: 'Porsche 911 GT3 RS Weissach',
        customer_name: 'Sophia Lindqvist',
        customer_email: 'sophia@nordicventures.io',
        customer_phone: '+1 (917) 555-0182',
        enquiry_type: 'financing',
        message:
          'Requesting 60-month tailored financing terms and trade-in appraisal for a 2022 Porsche 911 Turbo S (4,200 miles).',
        status: 'contacted',
        admin_notes: 'Sent initial appraisal sheet and financing schedule.',
        created_at: t,
        updated_at: t,
      },
      {
        id: 3,
        vehicle_id: 3,
        vehicle_name: 'Range Rover SV LWB',
        customer_name: 'David Okafor',
        customer_email: 'dokafor@stratfordlaw.com',
        customer_phone: '+1 (646) 555-0177',
        enquiry_type: 'purchase',
        message: 'Confirmed executive viewing completed; ready to proceed with wire deposit.',
        status: 'completed',
        admin_notes: 'Reservation agreement signed.',
        created_at: t,
        updated_at: t,
      },
    ],
    testimonials: [
      {
        id: 1,
        client_name: 'Marcus Vance',
        client_role: 'Managing Partner, Vance Capital',
        vehicle_purchased: '2025 Porsche 911 GT3 RS',
        quote:
          'After six months searching for a zero-story Weissach allocation, Raji Autos delivered my GT3 RS with complete telemetry logs and factory paint readings within ten days of first contact.',
        rating: 5,
        is_published: true,
        created_at: t,
      },
      {
        id: 2,
        client_name: 'Elena Rostova',
        client_role: 'Principal Architect, Atelier ER',
        vehicle_purchased: '2025 Range Rover SV LWB',
        quote:
          'Their trade-in valuation beat two franchise dealerships and the enclosed delivery arrived ahead of schedule with every document pre-cleared. Truly effortless acquisition.',
        rating: 5,
        is_published: true,
        created_at: t,
      },
      {
        id: 3,
        client_name: 'Dr. Tariq Al-Mansoor',
        client_role: 'Private Collector',
        vehicle_purchased: '2024 Aston Martin Vantage F1 Edition',
        quote:
          'Raji Autos inspects cars the way collectors actually evaluate them—no sales pressure, transparent service records, and immediate post-delivery support.',
        rating: 5,
        is_published: true,
        created_at: t,
      },
    ],
    services: [
      {
        id: 1,
        slug: 'vehicle-sales',
        number: '01',
        title: 'Curated Vehicle Sales',
        subtitle: 'Immediate showroom allocations',
        description:
          'Access hand-selected luxury sedans, flagship SUVs, performance coupes, and limited exotic automobiles held directly in our climate-controlled gallery.',
        deliverables: [
          'Full documented ownership & service dossier',
          'Transparent pricing with zero hidden dealer fees',
          'Nationwide & international enclosed transport',
        ],
        sort_order: 1,
      },
      {
        id: 2,
        slug: 'vehicle-sourcing',
        number: '02',
        title: 'Bespoke Vehicle Sourcing',
        subtitle: 'Global off-market acquisition',
        description:
          'When your exact exterior finish, interior stitching, or numbered allocation is not on the open market, our acquisition team locates and secures it directly from private collections.',
        deliverables: [
          'Direct access to European & North American private vaults',
          'Pre-purchase physical inspection before commitment',
          'Customs, title, and homologation coordination',
        ],
        sort_order: 2,
      },
      {
        id: 3,
        slug: 'trade-in-assistance',
        number: '03',
        title: 'Trade-In & Portfolio Rotation',
        subtitle: 'Seamless fleet upgrades',
        description:
          'Transition effortlessly from your current luxury or exotic vehicle with real-time market valuations, immediate equity credit, or consignment placement.',
        deliverables: [
          'Same-day market-benchmarked valuation',
          'Existing lease or finance payoff handling',
          'Tax-efficient trade-in structuring',
        ],
        sort_order: 3,
      },
      {
        id: 4,
        slug: 'vehicle-inspection',
        number: '04',
        title: '180-Point Provenance Inspection',
        subtitle: 'Forensic mechanical & paint verification',
        description:
          'Every vehicle is vetted by brand-certified master technicians using ultrasonic paint-depth mapping, ECU over-rev telemetry, and undercarriage diagnostics.',
        deliverables: [
          'Digital paint-thickness meter report across all panels',
          'Full OBD & manufacturer diagnostic readout',
          'Verified mileage & accident-free certification',
        ],
        sort_order: 4,
      },
      {
        id: 5,
        slug: 'purchase-consultation',
        number: '05',
        title: 'Tailored Purchase Consultation',
        subtitle: 'Bespoke financing & structuring',
        description:
          'Partner with our specialists to structure discreet private-bank financing, corporate fleet leasing, or collector-car insurance tailored to your portfolio.',
        deliverables: [
          'Confidential private-lender rate comparisons',
          'LLC & trust titling coordination',
          'Guaranteed residual & balloon options',
        ],
        sort_order: 5,
      },
      {
        id: 6,
        slug: 'customer-support',
        number: '06',
        title: 'Dedicated Concierge Support',
        subtitle: 'Long-term ownership stewardship',
        description:
          'Our relationship extends well beyond handover—covering scheduled maintenance logistics, PPF & ceramic care, seasonal storage, and warranty administration.',
        deliverables: [
          'Direct WhatsApp & phone concierge channel',
          'Priority scheduling with certified service partners',
          'Climate-controlled storage & battery care',
        ],
        sort_order: 6,
      },
    ],
    site_settings: {
      hero_headline: 'DRIVE YOUR NEXT CHAPTER.',
      hero_subheadline:
        'Discover exceptional vehicles selected for performance, comfort, and distinction.',
      hero_primary_cta: 'Explore Inventory',
      hero_secondary_cta: 'Contact Our Team',
      hero_image: '/src/assets/images/hero_flagship_gt_1796649568519.jpg',
      promo_active: false,
      promo_text: 'Private Viewing Appointments Now Open for 2025 Collector Arrivals',
      promo_link_label: 'Schedule Appointment',
      promo_link_url: '/contact',
      intro_eyebrow: 'The Raji Autos Standard',
      intro_title: 'Curated automotive architecture, verified provenance.',
      intro_body:
        'Every automobile in the Raji Autos collection undergoes a 180-point mechanical, paint-depth, and provenance verification before entering our gallery. From limited-production grand tourers to flagship executive SUVs, we pair uncompromising acquisition standards with white-glove international delivery.',
      intro_image: '/src/assets/images/showroom_interior_gallery_1796649569331.jpg',
      cta_headline: 'Looking for a bespoke specification or off-market allocation?',
      cta_subheadline:
        'Engage our acquisition specialists for discreet global sourcing, structured financing, and insured enclosed delivery.',
      contact_address: '440 Park Avenue South, Suite 100',
      contact_city: 'New York, NY 10016',
      contact_phone: '+1 (212) 555-0194',
      contact_whatsapp: '12125550194',
      contact_email: 'concierge@rajiautos.com',
      hours_weekday: 'Mon – Fri: 9:00 AM – 7:00 PM',
      hours_saturday: 'Saturday: 10:00 AM – 6:00 PM',
      hours_sunday: 'Sunday: Private Appointment Only',
      social_instagram: 'https://instagram.com/rajiautos',
      social_youtube: 'https://youtube.com/@rajiautos',
      social_linkedin: 'https://linkedin.com/company/raji-autos',
      social_x: 'https://x.com/rajiautos',
    },
    newsletter_subscribers: [],
    admin_users: [],
    activity_logs: [
      {
        id: 1,
        actor: 'System',
        action: 'Initialized showroom database',
        entity_type: 'system',
        entity_label: 'Raji Autos Catalogue',
        created_at: t,
      },
    ],
  };
}

class ShowroomStore {
  private filePath: string;
  private state: DatabaseState;

  constructor() {
    const dataDir = resolveWritableDir('data');
    this.filePath = path.join(dataDir, 'raji_autos.json');
    this.state = this.loadOrSeed();
  }

  private loadOrSeed(): DatabaseState {
    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as DatabaseState;
        if (parsed && Array.isArray(parsed.vehicles) && parsed.site_settings) {
          return parsed;
        }
      } catch {
        // Fall through to clean initial seed
      }
    }
    const seeded = createInitialState();
    this.persistState(seeded);
    return seeded;
  }

  private persistState(nextState: DatabaseState): void {
    const tmpFile = `${this.filePath}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(nextState, null, 2), 'utf8');
    fs.renameSync(tmpFile, this.filePath);
  }

  getData(): DatabaseState {
    return this.state;
  }

  save(): void {
    this.persistState(this.state);
  }

  nextId(key: keyof DatabaseState['counters']): number {
    this.state.counters[key] += 1;
    return this.state.counters[key];
  }

  logActivity(actor: string, action: string, entityType: string, entityLabel: string): void {
    const id = this.nextId('activity_logs');
    this.state.activity_logs.unshift({
      id,
      actor,
      action,
      entity_type: entityType,
      entity_label: entityLabel,
      created_at: nowIso(),
    });
    if (this.state.activity_logs.length > 250) {
      this.state.activity_logs = this.state.activity_logs.slice(0, 250);
    }
    this.save();
  }
}

export const store = new ShowroomStore();

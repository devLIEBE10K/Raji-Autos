export type VehicleStatus = 'available' | 'reserved' | 'sold';

export interface Vehicle {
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
  status: VehicleStatus;
  is_featured: boolean;
  is_new_arrival: boolean;
  popularity: number;
  description: string;
  features: string[];
  images: string[];
  created_at: string;
  updated_at: string;
}

export type EnquiryStatus = 'pending' | 'contacted' | 'completed';
export type EnquiryType = 'purchase' | 'financing' | 'trade-in' | 'sourcing' | 'general';

export interface Enquiry {
  id: number;
  vehicle_id: number | null;
  vehicle_name: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  enquiry_type: EnquiryType;
  message: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: number;
  client_name: string;
  client_role: string;
  vehicle_purchased: string;
  quote: string;
  rating: number;
  is_published: boolean;
  created_at: string;
}

export interface DealershipService {
  id: number;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  sort_order: number;
}

export interface SiteContent {
  hero_headline: string;
  hero_subheadline: string;
  hero_primary_cta: string;
  hero_secondary_cta: string;
  hero_image: string;
  promo_active: boolean;
  promo_text: string;
  promo_link_label: string;
  promo_link_url: string;
  intro_eyebrow: string;
  intro_title: string;
  intro_body: string;
  intro_image: string;
  cta_headline: string;
  cta_subheadline: string;
  contact_address: string;
  contact_city: string;
  contact_phone: string;
  contact_whatsapp: string;
  contact_email: string;
  hours_weekday: string;
  hours_saturday: string;
  hours_sunday: string;
  social_instagram: string;
  social_youtube: string;
  social_linkedin: string;
  social_x: string;
}

export interface ActivityLog {
  id: number;
  actor: string;
  action: string;
  entity_type: string;
  entity_label: string;
  created_at: string;
}

export interface AdminStats {
  totalVehicles: number;
  availableVehicles: number;
  reservedVehicles: number;
  soldVehicles: number;
  pendingEnquiries: number;
  totalEnquiries: number;
  featuredCount: number;
  portfolioValue: number;
  byBodyType: Array<{ name: string; count: number; value: number }>;
  byStatus: Array<{ name: string; count: number }>;
  enquiriesByStatus: Array<{ name: string; count: number }>;
  recentActivity: ActivityLog[];
}

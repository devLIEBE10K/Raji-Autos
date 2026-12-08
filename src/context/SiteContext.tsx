import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchSiteData } from '../lib/api';
import { DealershipService, SiteContent, Testimonial } from '../types';

const FALLBACK_CONTENT: SiteContent = {
  hero_headline: 'DRIVE YOUR NEXT CHAPTER.',
  hero_subheadline:
    'Discover exceptional vehicles selected for performance, comfort, and distinction.',
  hero_primary_cta: 'Explore Inventory',
  hero_secondary_cta: 'Contact Our Team',
  hero_image: '/src/assets/images/hero_flagship_gt_1796649568519.jpg',
  promo_active: false,
  promo_text: '',
  promo_link_label: '',
  promo_link_url: '/contact',
  intro_eyebrow: 'The Raji Autos Standard',
  intro_title: 'Curated automotive architecture, verified provenance.',
  intro_body:
    'Every automobile in the Raji Autos collection undergoes a 180-point mechanical, paint-depth, and provenance verification before entering our gallery.',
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
};

interface SiteContextValue {
  content: SiteContent;
  testimonials: Testimonial[];
  services: DealershipService[];
  loading: boolean;
  refreshSite: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>(FALLBACK_CONTENT);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [services, setServices] = useState<DealershipService[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshSite = useCallback(async () => {
    try {
      const data = await fetchSiteData();
      setContent({ ...FALLBACK_CONTENT, ...data.content });
      setTestimonials(data.testimonials);
      setServices(data.services);
    } catch {
      // Keep fallback content if offline during initial boot
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ content, testimonials, services, loading, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}

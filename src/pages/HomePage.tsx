import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { VehicleCard } from '../components/VehicleCard';
import { ShowroomImage } from '../components/ShowroomImage';
import { useSite } from '../context/SiteContext';
import { fetchVehicles, formatCurrency } from '../lib/api';
import { Vehicle } from '../types';

export function HomePage() {
  const { content, testimonials } = useSite();
  const [featured, setFeatured] = useState<Vehicle[]>([]);
  const [arrivals, setArrivals] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);

  const { scrollY } = useScroll();
  const heroImageY = useTransform(scrollY, [0, 700], [0, 90]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchVehicles({ featured: true, sort: 'popular' }),
      fetchVehicles({ newArrival: true, sort: 'newest' }),
    ])
      .then(([featList, arrivalList]) => {
        if (!active) return;
        setFeatured(featList.slice(0, 3));
        setArrivals(arrivalList.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Cinematic subtle slide rotation across flagship featured imagery
  const heroSlides = [
    {
      image: content.hero_image,
      label: featured[0]?.name || 'Aston Martin DBS 770 Ultimate',
      year: featured[0]?.year || 2025,
      price: featured[0]?.price || 585000000,
      slug: featured[0]?.slug || '',
    },
    ...featured
      .filter((v) => v.images[0] && v.images[0] !== content.hero_image)
      .slice(0, 2)
      .map((v) => ({
        image: v.images[0],
        label: v.name,
        year: v.year,
        price: v.price,
        slug: v.slug,
      })),
  ];

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[heroSlideIndex] || heroSlides[0];

  const pillars = [
    {
      number: '01',
      title: '180-Point Forensic Audit',
      detail: 'Ultrasonic paint-depth readings, ECU telemetry verification, and factory build-sheet authentication on every chassis.',
    },
    {
      number: '02',
      title: 'Global Off-Market Sourcing',
      detail: 'Discreet acquisition access to private European and North American collections before public listing.',
    },
    {
      number: '03',
      title: 'Transparent Structuring',
      detail: 'Bespoke private-bank financing, seamless multi-car trade-ins, and zero hidden documentation surcharges.',
    },
    {
      number: '04',
      title: 'Insured Enclosed Delivery',
      detail: 'Climate-controlled single-car carrier logistics directly to your residence or private hangar worldwide.',
    },
  ];

  return (
    <div>
      {/* 1. CINEMATIC FULL-SCREEN HERO */}
      <section className="relative min-h-[88vh] bg-[#09090B] text-white overflow-hidden flex items-end">
        {/* Parallax Backdrop with Cinematic Crossfade */}
        <motion.div
          style={{ y: heroImageY }}
          className="absolute inset-0 pointer-events-none"
        >
          {heroSlides.map((slide, idx) => (
            <img
              key={`${slide.image}-${idx}`}
              src={slide.image}
              alt={slide.label}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-out ${
                idx === heroSlideIndex ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
              }`}
              style={{ transitionProperty: 'opacity, transform' }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-[#09090B]/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/85 via-[#09090B]/35 to-transparent" />
        </motion.div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-28 pb-16 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8 space-y-6"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B6FF2E]">
                Private Showroom · New York
              </p>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.03] text-white max-w-3xl">
                {content.hero_headline}
              </h1>
              <p className="text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
                {content.hero_subheadline}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/inventory"
                  className="px-7 py-3.5 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#A3EB1C] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  {content.hero_primary_cta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="px-7 py-3.5 bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-semibold uppercase tracking-wider hover:bg-white hover:text-[#09090B] transition-colors whitespace-nowrap"
                >
                  {content.hero_secondary_cta}
                </Link>
              </div>
            </motion.div>

            {/* Featured Spotlight Switcher & Scroll Cue */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4 flex flex-col lg:items-end justify-between gap-6"
            >
              {activeSlide && (
                <div className="w-full max-w-xs bg-[#111114]/80 backdrop-blur-md border border-white/15 p-5">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-2">
                    <span className="uppercase tracking-wider">In Gallery Frame</span>
                    <span className="font-mono tabular-nums">{activeSlide.year}</span>
                  </div>
                  <p className="font-display text-xl font-medium text-white truncate">
                    {activeSlide.label}
                  </p>
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="font-mono text-sm text-[#B6FF2E] tabular-nums">
                      {formatCurrency(activeSlide.price)}
                    </span>
                    {activeSlide.slug && (
                      <Link
                        to={`/inventory/${activeSlide.slug}`}
                        className="text-xs font-medium text-white hover:text-[#B6FF2E] inline-flex items-center gap-1"
                      >
                        Inspect
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                  {heroSlides.length > 1 && (
                    <div className="mt-4 flex items-center gap-1.5">
                      {heroSlides.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setHeroSlideIndex(i)}
                          aria-label={`View featured vehicle ${i + 1}`}
                          className={`h-1 transition-all ${
                            i === heroSlideIndex ? 'w-8 bg-[#B6FF2E]' : 'w-4 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              <a
                href="#featured-collection"
                className="hidden sm:inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-[#B6FF2E] transition-colors"
              >
                <span>Scroll to explore</span>
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED VEHICLES */}
      <section id="featured-collection" className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3F6212]">
                Curated Collection
              </p>
              <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-[#09090B]">
                Featured Automobiles
              </h2>
            </div>
            <Link
              to="/inventory"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#09090B] hover:text-[#3F6212] transition-colors whitespace-nowrap"
            >
              View Full Inventory
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[0, 1, 2].map((n) => (
                <div key={n} className="border border-zinc-200 bg-zinc-50 animate-pulse">
                  <div className="aspect-[4/3] bg-zinc-200" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 w-24 bg-zinc-200" />
                    <div className="h-6 w-48 bg-zinc-200" />
                    <div className="h-4 w-32 bg-zinc-200 pt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured.map((vehicle, index) => (
                <motion.div
                  key={vehicle.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                >
                  <VehicleCard vehicle={vehicle} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="border border-zinc-200 p-12 text-center">
              <p className="text-zinc-600 mb-4">New allocations are currently being prepared.</p>
              <Link to="/inventory" className="text-sm font-semibold underline">
                Browse full catalogue
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 3. DEALERSHIP INTRODUCTION & ARCHITECTURAL STORY */}
      <section className="py-20 md:py-28 bg-[#F8F8F7] border-y border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8 py-2">
              <div className="space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3F6212]">
                  {content.intro_eyebrow}
                </p>
                <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-[#09090B] leading-[1.08]">
                  {content.intro_title}
                </h2>
                <p className="text-base text-zinc-600 leading-relaxed max-w-xl">
                  {content.intro_body}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/about"
                  className="px-6 py-3 bg-[#09090B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-zinc-800 transition-colors"
                >
                  Our Pedigree
                </Link>
                <Link
                  to="/services"
                  className="px-6 py-3 border border-zinc-300 text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:border-[#09090B] transition-colors"
                >
                  Concierge Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ShowroomImage
                src={content.intro_image}
                alt="RAJI AUTOS Architectural Showroom Gallery"
                aspectClass="aspect-[16/10] lg:h-full"
              />
            </div>
          </div>

          {/* 4-Column Why Choose Raji Autos Strip */}
          <div className="mt-16 pt-14 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {pillars.map((pillar) => (
              <div key={pillar.number} className="space-y-3">
                <span className="font-mono text-xs font-medium text-[#3F6212]">
                  {pillar.number}.
                </span>
                <h3 className="text-base font-semibold text-[#09090B]">{pillar.title}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LATEST ARRIVALS */}
      {arrivals.length > 0 && (
        <section className="py-20 md:py-28 bg-[#09090B] text-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B6FF2E]">
                  Just Entered Gallery
                </p>
                <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-white">
                  Latest Arrivals
                </h2>
              </div>
              <Link
                to="/inventory?sort=newest"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#B6FF2E] hover:underline whitespace-nowrap"
              >
                Explore Latest Additions
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {arrivals.map((vehicle) => (
                <Link
                  key={vehicle.id}
                  to={`/inventory/${vehicle.slug}`}
                  className="group bg-[#111114] border border-white/10 hover:border-[#B6FF2E] transition-colors duration-200 flex flex-col"
                >
                  <div className="overflow-hidden">
                    <ShowroomImage
                      src={vehicle.images[0]}
                      alt={`${vehicle.year} ${vehicle.name}`}
                      aspectClass="aspect-[4/3]"
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1.5">
                        <span className="font-mono tabular-nums">{vehicle.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{vehicle.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span>{vehicle.horsepower} hp</span>
                      </div>
                      <h3 className="text-lg font-semibold text-white group-hover:text-[#B6FF2E] transition-colors">
                        {vehicle.name}
                      </h3>
                    </div>
                    <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="font-mono text-base font-medium text-white tabular-nums">
                        {formatCurrency(vehicle.price)}
                      </span>
                      <span className="text-xs font-semibold text-[#B6FF2E] inline-flex items-center gap-1">
                        View Specs
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. CLIENT TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="py-20 md:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-14 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3F6212]">
                Client Reflections
              </p>
              <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-[#09090B]">
                Trusted by collectors worldwide.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.slice(0, 3).map((item) => (
                <blockquote
                  key={item.id}
                  className="p-8 border border-zinc-200 bg-white flex flex-col justify-between gap-8"
                >
                  <p className="text-sm text-zinc-700 leading-relaxed">“{item.quote}”</p>
                  <div className="pt-5 border-t border-zinc-100">
                    <p className="text-sm font-semibold text-[#09090B]">{item.client_name}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{item.client_role}</p>
                    {item.vehicle_purchased && (
                      <p className="text-xs font-mono text-[#3F6212] mt-2">
                        Acquired: {item.vehicle_purchased}
                      </p>
                    )}
                  </div>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. PRIVATE ACQUISITION CTA SECTION */}
      <section className="py-20 md:py-24 bg-[#111114] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B6FF2E]">
              <ShieldCheck className="w-4 h-4" />
              <span>Private Client Desk</span>
            </div>
            <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight leading-tight">
              {content.cta_headline}
            </h2>
            <p className="text-base text-zinc-400 leading-relaxed">{content.cta_subheadline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/contact"
              className="px-7 py-4 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#A3EB1C] transition-colors whitespace-nowrap"
            >
              Speak With Acquisition Desk
            </Link>
            <Link
              to="/inventory"
              className="px-7 py-4 border border-white/20 text-white text-xs font-semibold uppercase tracking-wider hover:border-white transition-colors whitespace-nowrap"
            >
              Browse Catalogue
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

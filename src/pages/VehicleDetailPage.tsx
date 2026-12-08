import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { ShowroomImage } from '../components/ShowroomImage';
import { VehicleCard } from '../components/VehicleCard';
import { useSite } from '../context/SiteContext';
import { fetchVehicleBySlug, formatCurrency, formatNumber, submitEnquiry } from '../lib/api';
import { Vehicle } from '../types';

export function VehicleDetailPage() {
  const { slug = '' } = useParams();
  const { content } = useSite();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [similar, setSimilar] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Enquiry Form State
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [enquiryType, setEnquiryType] = useState('purchase');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActivePhoto(0);
    fetchVehicleBySlug(slug)
      .then((res) => {
        if (!active) return;
        setVehicle(res.vehicle);
        setSimilar(res.similar);
        setMessage(
          `I am interested in the ${res.vehicle.year} ${res.vehicle.name} (${formatCurrency(
            res.vehicle.price
          )}). Please share full provenance records and viewing availability.`
        );
      })
      .catch((err: any) => {
        if (active) setError(err.message || 'Vehicle not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!lightboxOpen || !vehicle) return;
    const total = vehicle.images.length;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowRight' && total > 1)
        setActivePhoto((prev) => (prev + 1) % total);
      else if (e.key === 'ArrowLeft' && total > 1)
        setActivePhoto((prev) => (prev - 1 + total) % total);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, vehicle]);

  async function handleEnquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vehicle) return;
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      const res = await submitEnquiry({
        vehicle_id: vehicle.id,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        enquiry_type: enquiryType,
        message,
      });
      setSubmitSuccess(res.message);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="h-8 w-40 bg-zinc-200 animate-pulse mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 aspect-[4/3] bg-zinc-200 animate-pulse" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-10 w-3/4 bg-zinc-200 animate-pulse" />
            <div className="h-6 w-1/3 bg-zinc-200 animate-pulse" />
            <div className="h-40 bg-zinc-100 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center space-y-5">
        <h1 className="font-display text-4xl font-semibold text-[#09090B]">
          Vehicle Dossier Unavailable
        </h1>
        <p className="text-sm text-zinc-600">{error || 'This vehicle could not be found.'}</p>
        <Link
          to="/inventory"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#09090B] text-white text-xs font-semibold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Inventory
        </Link>
      </div>
    );
  }

  const photos = vehicle.images.length > 0 ? vehicle.images : [''];
  const cleanWhatsapp = (content.contact_whatsapp || '12125550194').replace(/[^0-9]/g, '');
  const whatsappText = encodeURIComponent(
    `Hello RAJI AUTOS, I would like to enquire about the ${vehicle.year} ${vehicle.name} listed at ${formatCurrency(
      vehicle.price
    )}.`
  );
  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${whatsappText}`;

  const specs = [
    { label: 'Manufacturer', value: vehicle.brand },
    { label: 'Model', value: vehicle.model },
    { label: 'Model Year', value: String(vehicle.year), mono: true },
    { label: 'Mileage', value: `${formatNumber(vehicle.mileage)} km`, mono: true },
    { label: 'Engine', value: vehicle.engine },
    { label: 'Output', value: `${vehicle.horsepower} hp`, mono: true },
    { label: 'Transmission', value: vehicle.transmission },
    { label: 'Drivetrain', value: vehicle.drivetrain },
    { label: 'Fuel Type', value: vehicle.fuel_type },
    { label: 'Body Style', value: vehicle.body_type },
    { label: 'Exterior', value: vehicle.exterior_color },
    { label: 'Interior', value: vehicle.interior_color },
    { label: 'Condition', value: vehicle.condition },
    { label: 'Chassis / VIN', value: vehicle.vin, mono: true },
  ];

  return (
    <div className="bg-white">
      {/* Breadcrumb Bar */}
      <div className="border-b border-zinc-200 bg-[#F8F8F7]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4 text-xs text-zinc-500">
          <Link
            to="/inventory"
            className="inline-flex items-center gap-2 font-medium text-[#09090B] hover:text-[#3F6212]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Inventory
          </Link>
          <div className="hidden sm:flex items-center gap-2">
            <span>{vehicle.brand}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#09090B] font-medium">{vehicle.name}</span>
          </div>
        </div>
      </div>

      {/* Main Split Dossier */}
      <section className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Gallery & Specifications */}
          <div className="lg:col-span-7 space-y-12">
            <div className="space-y-4">
              <div className="relative group">
                <ShowroomImage
                  src={photos[activePhoto]}
                  alt={`${vehicle.year} ${vehicle.name} — View ${activePhoto + 1}`}
                  aspectClass="aspect-[4/3]"
                  priority
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open full-screen gallery"
                  className="absolute bottom-4 right-4 bg-[#09090B]/85 backdrop-blur-md text-white px-3.5 py-2 text-xs font-medium inline-flex items-center gap-2 hover:bg-[#B6FF2E] hover:text-[#09090B] transition-colors"
                >
                  <Expand className="w-3.5 h-3.5" />
                  Lightbox ({activePhoto + 1}/{photos.length})
                </button>
              </div>

              {photos.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {photos.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActivePhoto(idx)}
                      className={`overflow-hidden border-2 transition-colors ${
                        idx === activePhoto ? 'border-[#09090B]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <ShowroomImage
                        src={url}
                        alt={`${vehicle.name} thumbnail ${idx + 1}`}
                        aspectClass="aspect-[4/3]"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-4 pt-4 border-t border-zinc-200">
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#09090B]">
                Vehicle Overview
              </h2>
              <p className="text-base text-zinc-700 leading-relaxed">{vehicle.description}</p>
            </div>

            {/* Technical Specifications */}
            <div className="space-y-5 pt-4 border-t border-zinc-200">
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#09090B]">
                Technical Specifications
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-zinc-200">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="p-4 border-r border-b border-zinc-200 flex items-center justify-between gap-4"
                  >
                    <span className="text-xs text-zinc-500">{spec.label}</span>
                    <span
                      className={`text-xs font-semibold text-[#09090B] text-right ${
                        spec.mono ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Equipment & Options */}
            {vehicle.features.length > 0 && (
              <div className="space-y-5 pt-4 border-t border-zinc-200">
                <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#09090B]">
                  Notable Equipment &amp; Options
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {vehicle.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-zinc-700 py-1.5"
                    >
                      <Check className="w-4 h-4 text-[#3F6212] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: Contiguous Purchase & Enquiry Module */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="border border-zinc-200 bg-[#F8F8F7] p-7 md:p-8 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span className="font-mono tabular-nums">
                    {vehicle.year} · {vehicle.condition}
                  </span>
                  <span
                    className={`font-semibold uppercase tracking-wider ${
                      vehicle.status === 'available'
                        ? 'text-[#3F6212]'
                        : vehicle.status === 'reserved'
                          ? 'text-amber-700'
                          : 'text-zinc-900'
                    }`}
                  >
                    {vehicle.status}
                  </span>
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#09090B] tracking-tight">
                  {vehicle.name}
                </h1>
                <p className="font-mono text-2xl md:text-3xl font-semibold text-[#09090B] tabular-nums pt-1">
                  {formatCurrency(vehicle.price)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 py-4 border-y border-zinc-200 text-xs">
                <div>
                  <span className="text-zinc-500 block">Mileage</span>
                  <span className="font-mono font-semibold text-[#09090B] tabular-nums">
                    {formatNumber(vehicle.mileage)} km
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Powertrain</span>
                  <span className="font-semibold text-[#09090B]">{vehicle.horsepower} hp</span>
                </div>
              </div>

              {/* WhatsApp Direct Concierge */}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 bg-[#09090B] text-white hover:bg-zinc-800 transition-colors text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#B6FF2E]" />
                Enquire via WhatsApp Concierge
              </a>

              {/* Purchase / Financing Enquiry Form */}
              <form onSubmit={handleEnquirySubmit} className="space-y-4 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
                  Request Private Viewing or Financing
                </p>

                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-white border border-zinc-300 px-3.5 py-2.5 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full bg-white border border-zinc-300 px-3.5 py-2.5 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Phone Number"
                      className="w-full bg-white border border-zinc-300 px-3.5 py-2.5 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                    />
                  </div>
                  <select
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value)}
                    aria-label="Enquiry type"
                    className="w-full bg-white border border-zinc-300 px-3.5 py-2.5 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                  >
                    <option value="purchase">Direct Acquisition / Viewing</option>
                    <option value="financing">Tailored Financing Proposal</option>
                    <option value="trade-in">Purchase + Trade-In Valuation</option>
                  </select>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Questions or preferred viewing schedule..."
                    className="w-full bg-white border border-zinc-300 px-3.5 py-2.5 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                  />
                </div>

                {submitError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                    {submitError}
                  </p>
                )}
                {submitSuccess && (
                  <p className="text-xs text-[#3F6212] bg-[#B6FF2E]/25 border border-[#3F6212]/20 p-3 font-medium">
                    {submitSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 bg-[#B6FF2E] text-[#09090B] hover:bg-[#A3EB1C] transition-colors text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Submitting Enquiry...' : 'Submit Acquisition Enquiry'}
                </button>
              </form>
            </div>
          </aside>
        </div>
      </section>

      {/* Similar Vehicles */}
      {similar.length > 0 && (
        <section className="py-16 md:py-24 bg-[#F8F8F7] border-t border-zinc-200">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-end justify-between mb-10">
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#09090B]">
                Comparable Automobiles
              </h2>
              <Link to="/inventory" className="text-xs font-semibold underline text-[#09090B]">
                Explore All
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {similar.map((item) => (
                <VehicleCard key={item.id} vehicle={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#09090B]/95 backdrop-blur-md flex flex-col justify-between p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Vehicle photo gallery lightbox"
        >
          <div className="flex items-center justify-between text-white">
            <span className="text-sm font-medium">
              {vehicle.year} {vehicle.name} ·{' '}
              <span className="font-mono text-zinc-400">
                {activePhoto + 1} / {photos.length}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close lightbox"
              className="p-2 bg-white/10 hover:bg-[#B6FF2E] hover:text-[#09090B] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4">
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => setActivePhoto((prev) => (prev - 1 + photos.length) % photos.length)}
                aria-label="Previous photo"
                className="absolute left-2 md:left-4 z-10 p-3 bg-[#09090B]/80 text-white border border-white/20 hover:bg-[#B6FF2E] hover:text-[#09090B] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={photos[activePhoto]}
              alt={`${vehicle.name} full view ${activePhoto + 1}`}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] max-w-full object-contain"
            />

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => setActivePhoto((prev) => (prev + 1) % photos.length)}
                aria-label="Next photo"
                className="absolute right-2 md:right-4 z-10 p-3 bg-[#09090B]/80 text-white border border-white/20 hover:bg-[#B6FF2E] hover:text-[#09090B] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {photos.length > 1 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto">
              {photos.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  className={`w-20 h-14 overflow-hidden border-2 shrink-0 ${
                    idx === activePhoto ? 'border-[#B6FF2E]' : 'border-transparent opacity-50'
                  }`}
                >
                  <img
                    src={url}
                    alt={`Thumbnail ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

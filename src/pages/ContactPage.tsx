import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { isSafeUrl, submitEnquiry } from '../lib/api';

export function ContactPage() {
  const { content } = useSite();
  const [searchParams] = useSearchParams();
  const presetSubject = searchParams.get('subject') || '';

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [enquiryType, setEnquiryType] = useState('general');
  const [message, setMessage] = useState(
    presetSubject ? `I would like to consult regarding ${presetSubject}.` : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [mapZoom, setMapZoom] = useState(1);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await submitEnquiry({
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        enquiry_type: enquiryType,
        message,
      });
      setSuccessMsg(res.message);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setMessage('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to submit your enquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  const cleanWhatsapp = (content.contact_whatsapp || '12125550194').replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    'Hello RAJI AUTOS Concierge, I would like to speak with an advisor.'
  )}`;
  const mapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${content.contact_address}, ${content.contact_city}`
  )}`;

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#09090B] text-white py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B6FF2E]">
            Concierge Desk
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
            Contact Our Team
          </h1>
          <p className="text-base text-zinc-300 max-w-2xl leading-relaxed">
            Schedule a private gallery viewing, request an off-market allocation search, or speak
            directly with our acquisition advisors.
          </p>
        </div>
      </section>

      {/* Main Split: Details + Enquiry Form */}
      <section className="max-w-7xl mx-auto px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left: Direct Channels */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-[#3F6212] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#09090B]">Showroom Address</h2>
                  <p className="text-sm text-zinc-600 mt-1">{content.contact_address}</p>
                  <p className="text-sm text-zinc-600">{content.contact_city}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-[#3F6212] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#09090B]">Direct Telephone</h2>
                  <a
                    href={`tel:${content.contact_phone}`}
                    className="text-sm font-mono text-zinc-700 hover:text-[#09090B] mt-1 inline-block tabular-nums"
                  >
                    {content.contact_phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#3F6212] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#09090B]">Email Concierge</h2>
                  <a
                    href={`mailto:${content.contact_email}`}
                    className="text-sm text-zinc-700 hover:text-[#09090B] mt-1 inline-block"
                  >
                    {content.contact_email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-5 h-5 text-[#3F6212] shrink-0 mt-0.5" />
                <div className="text-sm text-zinc-600 space-y-1">
                  <h2 className="text-sm font-semibold text-[#09090B]">Business Hours</h2>
                  <p>{content.hours_weekday}</p>
                  <p>{content.hours_saturday}</p>
                  <p>{content.hours_sunday}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 space-y-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 bg-[#09090B] text-white hover:bg-zinc-800 transition-colors text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#B6FF2E]" />
                Message on WhatsApp
              </a>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-zinc-600">
                {isSafeUrl(content.social_instagram) && (
                  <a
                    href={content.social_instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#09090B]"
                  >
                    Instagram
                  </a>
                )}
                {isSafeUrl(content.social_youtube) && (
                  <a
                    href={content.social_youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#09090B]"
                  >
                    YouTube
                  </a>
                )}
                {isSafeUrl(content.social_linkedin) && (
                  <a
                    href={content.social_linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#09090B]"
                  >
                    LinkedIn
                  </a>
                )}
                {isSafeUrl(content.social_x) && (
                  <a
                    href={content.social_x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#09090B]"
                  >
                    X
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right: Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="border border-zinc-200 bg-[#F8F8F7] p-8 md:p-10">
              <h2 className="font-display text-3xl font-semibold text-[#09090B] mb-2">
                Send an Enquiry
              </h2>
              <p className="text-sm text-zinc-600 mb-8">
                A dedicated RAJI AUTOS specialist responds to all inquiries within two business hours.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#09090B] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-white border border-zinc-300 px-4 py-3 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#09090B] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-white border border-zinc-300 px-4 py-3 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#09090B] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+1 (000) 000-0000"
                      className="w-full bg-white border border-zinc-300 px-4 py-3 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#09090B] mb-1.5">
                      Enquiry Focus
                    </label>
                    <select
                      value={enquiryType}
                      onChange={(e) => setEnquiryType(e.target.value)}
                      className="w-full bg-white border border-zinc-300 px-4 py-3 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                    >
                      <option value="general">General Showroom Appointment</option>
                      <option value="purchase">Vehicle Purchase</option>
                      <option value="sourcing">Bespoke Vehicle Sourcing</option>
                      <option value="trade-in">Trade-In / Consignment Appraisal</option>
                      <option value="financing">Financing Consultation</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#09090B] mb-1.5">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your preferred vehicle, specification, or appointment date..."
                    className="w-full bg-white border border-zinc-300 px-4 py-3 text-sm text-[#09090B] focus:border-[#09090B] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                    {errorMsg}
                  </p>
                )}
                {successMsg && (
                  <p className="text-xs text-[#3F6212] bg-[#B6FF2E]/25 border border-[#3F6212]/20 p-3 font-medium">
                    {successMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-4 bg-[#B6FF2E] text-[#09090B] hover:bg-[#A3EB1C] transition-colors text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Google Maps Location Section */}
      <section className="border-t border-zinc-200 bg-[#09090B] text-white">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B6FF2E] mb-2">
                Location Map
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold">
                Visit the Flagship Gallery
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-white/20">
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                  aria-label="Zoom out map"
                  className="px-3 py-2 text-xs font-mono hover:bg-white/10"
                >
                  -
                </button>
                <span className="px-3 py-2 text-xs font-mono text-zinc-400 border-x border-white/20 tabular-nums">
                  {Math.round(mapZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                  aria-label="Zoom in map"
                  className="px-3 py-2 text-xs font-mono hover:bg-white/10"
                >
                  +
                </button>
              </div>
              <a
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#A3EB1C] transition-colors"
              >
                Open in Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Interactive Architectural District Grid Map */}
          <div className="relative h-[380px] md:h-[440px] w-full overflow-hidden border border-white/15 bg-[#111114]">
            <svg
              viewBox="0 0 1200 500"
              className="w-full h-full transition-transform duration-300 ease-out"
              style={{ transform: `scale(${mapZoom})` }}
              role="img"
              aria-label={`Interactive showroom location map for ${content.contact_address}, ${content.contact_city}`}
            >
              <rect width="1200" height="500" fill="#111114" />
              {/* City Blocks */}
              <g fill="#18181D" stroke="#27272E" strokeWidth="1">
                <rect x="60" y="40" width="210" height="120" />
                <rect x="310" y="40" width="240" height="120" />
                <rect x="590" y="40" width="250" height="120" />
                <rect x="880" y="40" width="260" height="120" />
                <rect x="60" y="200" width="210" height="130" />
                <rect x="310" y="200" width="240" height="130" />
                <rect x="590" y="200" width="250" height="130" fill="#1E2024" stroke="#B6FF2E" strokeOpacity="0.35" />
                <rect x="880" y="200" width="260" height="130" />
                <rect x="60" y="370" width="210" height="90" />
                <rect x="310" y="370" width="240" height="90" />
                <rect x="590" y="370" width="250" height="90" />
                <rect x="880" y="370" width="260" height="90" />
              </g>

              {/* Avenues & Streets */}
              <g stroke="#2E2E36" strokeWidth="2">
                <line x1="0" y1="180" x2="1200" y2="180" />
                <line x1="0" y1="350" x2="1200" y2="350" />
                <line x1="290" y1="0" x2="290" y2="500" />
                <line x1="570" y1="0" x2="570" y2="500" stroke="#3B3B45" strokeWidth="4" />
                <line x1="860" y1="0" x2="860" y2="500" />
              </g>

              {/* Street Labels */}
              <g fill="#71717A" fontSize="11" fontFamily="JetBrains Mono, monospace">
                <text x="582" y="95" transform="rotate(90 582 95)">PARK AVENUE SOUTH</text>
                <text x="330" y="172">E 30TH STREET</text>
                <text x="330" y="342">E 29TH STREET</text>
                <text x="872" y="110" transform="rotate(90 872 110)">LEXINGTON AVE</text>
              </g>

              {/* Showroom Location Marker */}
              <g transform="translate(650, 260)">
                <circle r="36" fill="#B6FF2E" fillOpacity="0.14" />
                <circle r="18" fill="#B6FF2E" fillOpacity="0.28" />
                <circle r="8" fill="#B6FF2E" />
              </g>
            </svg>

            {/* Floating Info Card */}
            <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:w-96 bg-[#09090B]/95 backdrop-blur-md border border-white/15 p-5">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#B6FF2E]">
                RAJI AUTOS · Flagship Showroom
              </p>
              <p className="text-sm font-semibold text-white mt-1">{content.contact_address}</p>
              <p className="text-xs text-zinc-400">{content.contact_city}</p>
              <p className="text-xs text-zinc-500 mt-2">
                Private valet arrival on Park Avenue South · Enclosed carrier unloading bay on E 29th St.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

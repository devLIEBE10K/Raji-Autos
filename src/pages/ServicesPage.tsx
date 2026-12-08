import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export function ServicesPage() {
  const { services } = useSite();

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#09090B] text-white py-20 md:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B6FF2E]">
            Bespoke Advisory
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight max-w-3xl">
            End-to-End Automotive Concierge &amp; Acquisition Services
          </h1>
          <p className="text-base text-zinc-300 max-w-2xl leading-relaxed">
            From private off-market vehicle sourcing to forensic pre-purchase inspections and
            tailored trade-in structuring, every service is handled by dedicated specialists.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="border border-zinc-200 bg-white p-8 md:p-10 flex flex-col justify-between gap-8 hover:border-[#09090B] transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-medium text-[#3F6212]">{service.number}.</span>
                  <span className="text-zinc-500">{service.subtitle}</span>
                </div>
                <h2 className="font-display text-3xl font-semibold text-[#09090B]">
                  {service.title}
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">{service.description}</p>

                {service.deliverables.length > 0 && (
                  <ul className="pt-4 space-y-2.5 border-t border-zinc-100">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs text-zinc-700">
                        <Check className="w-4 h-4 text-[#3F6212] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <Link
                  to={`/contact?subject=${encodeURIComponent(service.title)}`}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#09090B] hover:text-[#3F6212]"
                >
                  Request Consultation
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

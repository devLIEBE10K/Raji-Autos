import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ShowroomImage } from '../components/ShowroomImage';
import { useSite } from '../context/SiteContext';

export function AboutPage() {
  const { content } = useSite();

  const values = [
    {
      number: '01',
      title: 'Uncompromising Provenance',
      body: 'Every chassis entering RAJI AUTOS carries complete ownership history, manufacturer build sheets, and documented service intervals. We reject any vehicle with ambiguous mileage or structural repair.',
    },
    {
      number: '02',
      title: 'Forensic Inspection Protocol',
      body: 'Before photography or listing, master marque specialists conduct ultrasonic paint-depth mapping, compression and ECU over-rev telemetry checks, and road calibration.',
    },
    {
      number: '03',
      title: 'Discreet Client Stewardship',
      body: 'Private collectors, corporate principals, and international buyers rely on us for confidential transactions, LLC/trust registration handling, and direct point-to-point transport.',
    },
    {
      number: '04',
      title: 'Design-Led Curation',
      body: 'We select specifications that endure: rare factory paint-to-sample finishes, bespoke interior hides, ceramic braking packages, and low-production flagship allocations.',
    },
  ];

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#09090B] text-white py-20 md:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 max-w-4xl space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B6FF2E]">
            Brand Story &amp; Ethos
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight leading-[1.06]">
            Built for discerning drivers who value engineering and provenance.
          </h1>
          <p className="text-base md:text-lg text-zinc-300 leading-relaxed max-w-2xl">
            RAJI AUTOS was founded to replace high-volume dealership friction with an architectural,
            collector-grade acquisition experience.
          </p>
        </div>
      </section>

      {/* Showroom Story Split */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6">
            <ShowroomImage
              src={content.intro_image}
              alt="RAJI AUTOS Private Showroom Gallery"
              aspectClass="aspect-[16/10] lg:h-full"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-8">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3F6212]">
                Our Mission &amp; Vision
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#09090B]">
                Elevating every milestone of automotive ownership.
              </h2>
              <p className="text-base text-zinc-600 leading-relaxed">
                Our mission is to curate an unrivalled portfolio of luxury SUVs, sports cars,
                executive sedans, and exotic grand tourers—presenting each automobile with museum-grade
                transparency and bespoke advisory support.
              </p>
              <p className="text-base text-zinc-600 leading-relaxed">
                Our vision is to serve as a trusted lifelong partner for collectors and executives,
                guiding initial acquisition, portfolio rotation, private-bank structuring, and
                post-delivery stewardship across borders.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-zinc-200">
              <div>
                <p className="font-mono text-2xl font-semibold text-[#09090B] tabular-nums">180+</p>
                <p className="text-xs text-zinc-500 mt-1">Inspection Points</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#09090B] tabular-nums">100%</p>
                <p className="text-xs text-zinc-500 mt-1">Verified Titles</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#09090B] tabular-nums">48h</p>
                <p className="text-xs text-zinc-500 mt-1">Enclosed Dispatch</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="py-20 md:py-24 bg-[#F8F8F7] border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-14 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3F6212]">
              Dealership Pillars
            </p>
            <h2 className="font-display text-4xl font-semibold text-[#09090B]">
              Why clients trust RAJI AUTOS.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((v) => (
              <div key={v.number} className="bg-white border border-zinc-200 p-8 space-y-3">
                <span className="font-mono text-xs font-medium text-[#3F6212]">{v.number}.</span>
                <h3 className="text-xl font-semibold text-[#09090B]">{v.title}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 bg-[#09090B] text-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <h2 className="font-display text-3xl md:text-4xl font-semibold">
              Experience the gallery in person.
            </h2>
            <p className="text-sm text-zinc-400">
              Arrange a private showroom appointment or live video walkaround with our specialists.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/inventory"
              className="px-6 py-3.5 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
            >
              Explore Inventory
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3.5 border border-white/20 text-white text-xs font-semibold uppercase tracking-wider hover:border-white"
            >
              Schedule Appointment
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

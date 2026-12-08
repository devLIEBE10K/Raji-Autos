export function TermsPage() {
  const sections = [
    {
      id: 'purchase',
      number: '01',
      title: 'Vehicle Purchase Policies',
      body: 'All vehicles offered by RAJI AUTOS are subject to prior sale until a formal Purchase Agreement and cleared reservation deposit are executed. Every listing reflects accurate specifications, mileage, and known provenance at the time of inspection. Title transfer and registration documentation are issued exclusively upon receipt of cleared funds.',
    },
    {
      id: 'payment',
      number: '02',
      title: 'Payment Terms',
      body: 'RAJI AUTOS accepts domestic and international bank wire transfers, certified institutional financing disbursements, and verified escrow arrangements. Credit cards are not accepted for full vehicle balances. All wire instructions are verified verbally through a dedicated RAJI AUTOS director prior to transfer.',
    },
    {
      id: 'deposits',
      number: '03',
      title: 'Deposits & Reservations',
      body: 'A standard reservation deposit of 5% of the agreed purchase price (or a minimum of ₦5,000,000 NGN) removes a vehicle from active public availability for seven (7) calendar days while final financing, pre-purchase inspection, or transport logistics are completed. Reservations expire automatically if final settlement is not scheduled within the agreed window.',
    },
    {
      id: 'inspection',
      number: '04',
      title: 'Vehicle Inspection Policies',
      body: 'Every automobile completes our 180-point mechanical, diagnostic, and paint-depth inspection before entering the showroom. Independent third-party or marque-specialist pre-purchase inspections (PPI) are welcomed on-site at our gallery prior to final closing at the buyer’s expense.',
    },
    {
      id: 'refunds',
      number: '05',
      title: 'Refund & Cancellation Policies',
      body: 'Reservation deposits are 100% refundable if an independent pre-purchase inspection reveals undisclosed structural frame damage or material mechanical defects not noted in the RAJI AUTOS dossier. Once a Purchase Agreement is executed and title/transport dispatch begins, deposits become non-refundable to cover allocation holding and administrative costs.',
    },
    {
      id: 'privacy',
      number: '06',
      title: 'Privacy Policy',
      body: 'RAJI AUTOS treats all client personal, financial, and collection records with strict confidentiality. Enquiry submissions, identification records required for KYC/title registration, and private sourcing briefs are never sold or shared with third-party marketers. Data is retained solely to fulfill vehicle transactions, legal compliance, and requested allocation alerts.',
    },
  ];

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#09090B] text-white py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B6FF2E]">
            Governance &amp; Policies
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-zinc-400">
            Clear acquisition policies governing vehicle reservations, payments, inspections, and
            client privacy.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <aside className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-2 border-b lg:border-b-0 pb-6 lg:pb-0 border-zinc-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
              Sections
            </p>
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block py-2 text-sm font-medium text-zinc-600 hover:text-[#09090B] transition-colors"
              >
                <span className="font-mono text-xs text-[#3F6212] mr-2">{s.number}.</span>
                {s.title}
              </a>
            ))}
          </aside>

          <div className="lg:col-span-8 space-y-12">
            {sections.map((s) => (
              <article
                key={s.id}
                id={s.id}
                className="pb-10 border-b border-zinc-200 scroll-mt-24 space-y-3"
              >
                <span className="font-mono text-xs font-medium text-[#3F6212]">{s.number}.</span>
                <h2 className="font-display text-3xl font-semibold text-[#09090B]">{s.title}</h2>
                <p className="text-base text-zinc-600 leading-relaxed">{s.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

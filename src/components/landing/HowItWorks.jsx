const STEPS = [
  { n: "01", title: "Ask", copy: "Type it the way you'd say it out loud. No prompt engineering." },
  { n: "02", title: "Elyra remembers", copy: "The useful details get saved, so you never repeat yourself." },
  { n: "03", title: "Get it done", copy: "Draft, edit, export, or hand it off — in the same thread." },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto mt-24 max-w-shell px-5 sm:px-6">
      <div className="panel relative overflow-hidden px-6 py-14 sm:px-12">
        <div aria-hidden="true" className="absolute inset-0 dot-grid opacity-40 [mask-image:radial-gradient(ellipse_at_50%_50%,black,transparent_70%)]" />
        <div className="relative">
          <p className="mono-label text-center">How it works</p>
          <h2 className="mt-3 text-center font-heading text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[36px]">
            Three steps. <span className="text-gradient">That's it.</span>
          </h2>

          <div className="relative mt-12 grid gap-8 sm:grid-cols-3">
            <div
              aria-hidden="true"
              className="absolute left-[16%] right-[16%] top-5 hidden border-t border-dashed border-line sm:block"
            />
            {STEPS.map((step) => (
              <div key={step.n} className="relative text-center">
                <span className="relative z-10 inline-flex h-10 items-center justify-center rounded-full border border-line bg-surface px-3.5 font-mono text-[11px] tracking-[0.14em] text-brandink">
                  {step.n}
                </span>
                <h3 className="mt-4 font-heading text-[15px] font-semibold text-ink">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-[240px] text-[13.5px] leading-relaxed text-ink-soft">{step.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
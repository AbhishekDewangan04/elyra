const BRANDS = ["Northwind", "Lumen", "Quanta", "Foldr", "Orbital"];

export default function TrustStrip() {
  return (
    <section className="mx-auto mt-16 max-w-shell px-5 sm:px-6">
      <div className="flex flex-col items-center gap-6 border-y border-line py-8">
        <p className="mono-label text-center">Trusted by students, founders and freelancers</p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {BRANDS.map((brand) => (
            <span
              key={brand}
              className="font-heading text-[15px] font-semibold tracking-[-0.02em] text-ink-muted/70 transition hover:text-ink-soft"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
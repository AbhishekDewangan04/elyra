import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/site/Reveal";

function Counter({ to, suffix = "", prefix = "" }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return;
    }
    let frame;
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started) return;
        started = true;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - start) / 1100);
          setValue(Math.round(to * (1 - Math.pow(1 - progress, 3))));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [to]);

  return (
    <span ref={ref}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

const STATS = [
  { value: 10, suffix: "x", label: "Faster first drafts", note: "Compared to starting from a blank page." },
  { value: 20, suffix: "+", label: "Languages", note: "Ask in English, reply in Hindi or Hinglish." },
  { value: 0, suffix: "", label: "Setup", note: "No prompts to learn. Open and type." },
];

export default function StatsBand() {
  return (
    <section className="mx-auto mt-16 max-w-shell px-5 sm:px-6">
      <Reveal>
        <div className="panel grid grid-cols-1 divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {STATS.map((stat) => (
            <div key={stat.label} className="px-6 py-8 text-center sm:px-8">
              <p className="font-heading text-[38px] font-bold leading-none tracking-[-0.04em] text-ink">
                <Counter to={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mono-label mt-3">{stat.label}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{stat.note}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
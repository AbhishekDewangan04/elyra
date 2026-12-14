import Reveal from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/ui";

const QUOTES = [
  {
    quote: "It remembers my projects and drafts like I would. I stopped re-explaining myself in every chat.",
    name: "Priya",
    role: "Founder",
  },
  {
    quote: "The tutor lens got me through a data structures paper. It explains, then checks I actually understood.",
    name: "Dev",
    role: "Final-year student",
  },
  {
    quote: "I paste a client contract, it flags the clauses I should question. That used to be an hour of reading.",
    name: "Meera",
    role: "Freelance designer",
  },
];

export default function Testimonials() {
  return (
    <section className="mx-auto mt-24 max-w-shell px-5 sm:px-6">
      <SectionHeading label="In their words" title="Quietly" gradient="useful." />

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {QUOTES.map((item, index) => (
          <Reveal key={item.name} delay={index * 80}>
            <figure className="panel lift flex h-full flex-col justify-between p-6">
              <blockquote className="text-[14.5px] leading-relaxed text-ink">“{item.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 font-heading text-[12px] font-bold text-white"
                >
                  {item.name.charAt(0)}
                </span>
                <span>
                  <span className="block font-heading text-[13px] font-semibold text-ink">{item.name}</span>
                  <span className="mono-label text-[10px]">{item.role}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
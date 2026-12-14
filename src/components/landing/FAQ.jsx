import Reveal from "@/components/site/Reveal";
import FAQList from "@/components/site/FAQList";
import { SectionHeading } from "@/components/site/ui";

export default function FAQ() {
  return (
    <section className="mx-auto mt-24 max-w-shell px-5 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionHeading
          align="left"
          label="Questions"
          title="The things people"
          gradient="ask first."
          subtitle="Still unsure? Send a note from the about page and a human will answer."
        />
        <Reveal>
          <FAQList />
        </Reveal>
      </div>
    </section>
  );
}
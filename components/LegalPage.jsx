import { SectionHeading } from "./ui";

export default function LegalPage({ eyebrow, title, updated, sections }) {
  return (
    <div className="pm-container max-w-4xl py-16">
      <SectionHeading eyebrow={eyebrow} title={title} subtitle={`Last updated: ${updated}`} />
      <div className="pm-card space-y-8 p-8 sm:p-10">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="pm-heading text-xl font-bold">{section.heading}</h2>
            {section.paragraphs.map((paragraph, i) => (
              <p key={i} className="mt-3 leading-relaxed text-slate-600">{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

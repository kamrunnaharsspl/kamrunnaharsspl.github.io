import { motion } from "motion/react";
import { useSiteData } from "../data/siteDataContext";
import SectionHeader from "./SectionHeader";

export default function HowItWorksSection({
  sectionNumber,
}: {
  sectionNumber?: string;
}) {
  const { data } = useSiteData();
  const { howItWorks } = data;

  return (
    <section
      id={howItWorks.sectionId}
      className="py-16 sm:py-24 bg-[#141414] border-t border-white/10"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SectionHeader
          number={sectionNumber || howItWorks.number}
          ghostTitle={howItWorks.ghostTitle}
          eyebrow={howItWorks.eyebrow}
          heading={howItWorks.heading}
          subtitle={howItWorks.subtitle}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {howItWorks.steps.map((step, index) => (
            <motion.div
              key={step.stepNumber}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.4,
                delay: index * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`rounded-2xl p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 ${
                step.highlighted
                  ? "bg-[var(--site-accent)] text-white border border-[var(--site-accent)]"
                  : "bg-[#1C1C1C] text-white border border-white/10 hover:border-[var(--site-accent)]"
              }`}
            >
              <div>
                <div
                  className={`text-2xl font-extrabold tabular-nums mb-4 ${
                    step.highlighted ? "text-white" : "text-[var(--site-accent)]"
                  }`}
                >
                  {step.stepNumber}.
                </div>

                <h3 className="text-lg font-bold leading-snug mb-2">
                  {step.title}
                </h3>

                <p
                  className={`text-sm leading-relaxed ${
                    step.highlighted ? "text-white/95" : "text-white/70"
                  }`}
                >
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

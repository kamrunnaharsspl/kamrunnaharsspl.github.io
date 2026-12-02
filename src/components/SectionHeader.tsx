import { motion } from "motion/react";

interface SectionHeaderProps {
  number: string;
  ghostTitle: string;
  heading: string;
  eyebrow?: string;
  subtitle?: string;
}

export default function SectionHeader({
  number,
  ghostTitle,
  heading,
  eyebrow,
  subtitle,
}: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative mb-10 sm:mb-14 pt-4"
    >
      <div
        aria-hidden="true"
        className="ghost-outline-title absolute -top-3 sm:-top-6 left-0 text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-wider uppercase leading-none whitespace-nowrap overflow-hidden max-w-full"
      >
        {ghostTitle}
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-sm sm:text-base font-bold text-[var(--site-accent)] tabular-nums">
            {number}
          </span>
          {eyebrow && (
            <span className="text-xs sm:text-sm font-medium text-white/60 tracking-wide">
              {eyebrow}
            </span>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
          {heading}
        </h2>

        {subtitle && (
          <p className="mt-3 text-sm sm:text-base text-white/70 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  );
}

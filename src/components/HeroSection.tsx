import { ArrowDownRight, MessageCircle, Send } from "lucide-react";
import { motion } from "motion/react";
import { buildWhatsAppUrl } from "../data/siteData";
import { sanitizeExternalUrl } from "../lib/dataService";
import { useSiteData } from "../data/siteDataContext";
import AnimatedCounter from "./AnimatedCounter";

interface HeroSectionProps {
  onOpenInquiry: () => void;
}

export default function HeroSection({ onOpenInquiry }: HeroSectionProps) {
  const { data } = useSiteData();
  const { hero, contactConfig, statsBar, flatSection } = data;

  const whatsappUrl = buildWhatsAppUrl(
    contactConfig.whatsappNumber,
    contactConfig.defaultWhatsAppMessage
  );
  const messengerUrl = sanitizeExternalUrl(contactConfig.messengerUrl) || "#";

  const scrollToFlat = () => {
    const el = document.getElementById(flatSection.sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#141414] pt-12 pb-16 sm:pt-20 sm:pb-24"
    >
      {/* Subtle accent radial gradient glow */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: "var(--site-accent)" }}
        className="pointer-events-none absolute -top-24 right-[-10%] w-[420px] sm:w-[620px] h-[420px] sm:h-[620px] rounded-full opacity-15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        style={{ backgroundColor: "var(--site-accent)" }}
        className="pointer-events-none absolute bottom-10 left-[-12%] w-[300px] sm:w-[440px] h-[300px] sm:h-[440px] rounded-full opacity-10 blur-[110px]"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          {/* Small Accent Eyebrow */}
          <p className="text-xs sm:text-sm font-bold tracking-[0.2em] text-[var(--site-accent)] mb-3">
            {hero.eyebrow}
          </p>

          {/* Huge Bold Hero Name */}
          <h1 className="text-[2.75rem] sm:text-[4.5rem] lg:text-[5.5rem] font-extrabold tracking-tight text-white leading-[1.03] mb-4">
            {hero.name}
          </h1>

          {/* Role Line */}
          <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] text-white/75 mb-8">
            {hero.role}
          </p>

          {/* Big Bangla Statement + Subline + Full Apartment Feature Summary */}
          <div className="border-t border-white/10 pt-7 mb-8">
            <p className="text-2xl sm:text-4xl lg:text-[2.75rem] font-bold text-white leading-[1.25] mb-3">
              {hero.headline}
            </p>
            <p className="text-base sm:text-xl text-white/75 leading-relaxed max-w-2xl mb-4">
              {hero.subline}
            </p>
            <p className="text-xs sm:text-sm font-medium text-[var(--site-accent)] leading-relaxed">
              {hero.featureSummaryLine}
            </p>
          </div>

          {/* Actions + Row of Round Dark Icon Buttons (WhatsApp & Messenger ONLY) */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToFlat}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{hero.primaryCta}</span>
              <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenInquiry}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#1C1C1C] border border-white/15 rounded-xl hover:border-[var(--site-accent)] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{hero.secondaryCta}</span>
            </button>

            <div className="flex items-center gap-3 pl-0 sm:pl-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={contactConfig.floatingWhatsAppAria}
                title={contactConfig.whatsappButtonLabel}
                className="w-12 h-12 rounded-full bg-[#1C1C1C] border border-white/15 text-white flex items-center justify-center hover:border-[var(--site-accent)] hover:text-[var(--site-accent)] hover:-translate-y-0.5 transition-all duration-150"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
              </a>

              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={contactConfig.floatingMessengerAria}
                title={contactConfig.messengerButtonLabel}
                className="w-12 h-12 rounded-full bg-[#1C1C1C] border border-white/15 text-white flex items-center justify-center hover:border-[var(--site-accent)] hover:text-[var(--site-accent)] hover:-translate-y-0.5 transition-all duration-150"
              >
                <Send className="w-5 h-5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* Real Facts Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 sm:mt-16 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
        >
          {statsBar.map((stat) => (
            <div
              key={stat.label}
              className="bg-[#1C1C1C] border border-white/10 rounded-xl px-5 py-5 hover:border-[var(--site-accent)] transition-colors"
            >
              <div className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-1 tabular-nums">
                {stat.prefix}
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
              </div>
              <p className="text-xs sm:text-sm text-white/65 leading-snug">
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

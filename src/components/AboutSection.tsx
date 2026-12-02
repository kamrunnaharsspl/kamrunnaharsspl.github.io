import { motion } from "motion/react";
import { useSiteData } from "../data/siteDataContext";
import SectionHeader from "./SectionHeader";

export default function AboutSection({
  sectionNumber,
}: {
  sectionNumber?: string;
}) {
  const { data } = useSiteData();
  const { aboutSection } = data;
  const { kamrun, sspl } = aboutSection;

  return (
    <section
      id={aboutSection.sectionId}
      className="py-16 sm:py-24 bg-[#141414] border-t border-white/10"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SectionHeader
          number={sectionNumber || aboutSection.number}
          ghostTitle={aboutSection.ghostTitle}
          heading={aboutSection.heading}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Card: About Kamrun Nahar */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-4 mb-6">
                {kamrun.showAvatar !== false &&
                  (kamrun.avatarImage ? (
                    <img
                      src={kamrun.avatarImage}
                      alt={kamrun.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-full object-cover border-2 border-[var(--site-accent)] shrink-0"
                    />
                  ) : (
                    <div
                      aria-label={kamrun.name}
                      className="w-16 h-16 rounded-full bg-[#242424] border-2 border-[var(--site-accent)] text-white font-extrabold text-xl flex items-center justify-center shrink-0 tracking-tight"
                    >
                      {kamrun.avatarInitials}
                    </div>
                  ))}

                <div>
                  <h3 className="text-xl font-extrabold text-white">
                    {kamrun.name}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-[var(--site-accent)] mt-0.5">
                    {kamrun.role}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-white/75 leading-[1.75]">
                {kamrun.shortBio && <p>{kamrun.shortBio}</p>}
                {kamrun.longBio && <p>{kamrun.longBio}</p>}
              </div>
            </div>
          </motion.div>

          {/* Right Card: About SSPL */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <p className="text-xs sm:text-sm font-bold text-[var(--site-accent)] mb-1">
                {sspl.subtitle}
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-4">
                {sspl.title}
              </h3>
              <p className="text-sm sm:text-base text-white/75 leading-[1.75] mb-6">
                {sspl.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-white/10">
                {sspl.communityFeatures.map((item) => (
                  <div
                    key={item.code}
                    className="bg-[#141414] border border-white/10 rounded-xl p-4"
                  >
                    <div className="text-xs font-bold text-[var(--site-accent)] tabular-nums mb-1.5">
                      {item.code}.
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-white mb-1">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

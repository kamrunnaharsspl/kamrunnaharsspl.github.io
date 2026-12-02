import { ExternalLink, MessageCircle, Send } from "lucide-react";
import { motion } from "motion/react";
import { buildWhatsAppUrl } from "../data/siteData";
import { sanitizeExternalUrl } from "../lib/dataService";
import { useSiteData } from "../data/siteDataContext";
import SectionHeader from "./SectionHeader";
import InquiryFormCard from "./InquiryFormCard";

interface ContactSectionProps {
  sectionNumber?: string;
  selectedApartmentName?: string;
}

export default function ContactSection({
  sectionNumber,
  selectedApartmentName,
}: ContactSectionProps) {
  const { data } = useSiteData();
  const { contactSection, contactConfig, inquiryForm } = data;
  const whatsappUrl = buildWhatsAppUrl(
    contactConfig.whatsappNumber,
    contactConfig.defaultWhatsAppMessage
  );
  const messengerUrl = sanitizeExternalUrl(contactConfig.messengerUrl) || "#";
  const extraLinks = Array.isArray(contactConfig.extraSocialLinks)
    ? contactConfig.extraSocialLinks
    : [];

  return (
    <section
      id={contactSection.sectionId}
      className="py-16 sm:py-24 bg-[#141414] border-t border-white/10"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SectionHeader
          number={sectionNumber || contactSection.number}
          ghostTitle={contactSection.ghostTitle}
          heading={contactSection.heading}
          subtitle={contactSection.description}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Direct Contact Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 sm:p-8"
          >
            <h3 className="text-xl font-extrabold text-white mb-3">
              {contactSection.directHeading}
            </h3>
            <p className="text-sm text-white/70 leading-relaxed mb-6">
              {contactSection.description}
            </p>

            <div className="flex flex-col gap-3.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm sm:text-base font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>{contactConfig.whatsappButtonLabel}</span>
              </a>

              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm sm:text-base font-bold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap"
              >
                <Send className="w-4 h-4 text-[var(--site-accent)]" aria-hidden="true" />
                <span>{contactConfig.messengerButtonLabel}</span>
              </a>

              {extraLinks.map(
                (link: { id?: string; label: string; url: string }) => {
                  const safeUrl = sanitizeExternalUrl(link.url);
                  if (!safeUrl || !link.label) return null;
                  return (
                    <a
                      key={link.id || link.label}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] transition-colors whitespace-nowrap"
                    >
                      <ExternalLink
                        className="w-4 h-4 text-[var(--site-accent)]"
                        aria-hidden="true"
                      />
                      <span>{link.label}</span>
                    </a>
                  );
                }
              )}
            </div>
          </motion.div>

          {/* Right: Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            id={inquiryForm.sectionId}
            className="lg:col-span-7 bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 sm:p-8"
          >
            <h3 className="text-xl font-extrabold text-white mb-1">
              {inquiryForm.heading}
            </h3>
            <p className="text-sm text-white/65 mb-6">
              {inquiryForm.subtitle}
            </p>

            <InquiryFormCard selectedApartmentName={selectedApartmentName} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

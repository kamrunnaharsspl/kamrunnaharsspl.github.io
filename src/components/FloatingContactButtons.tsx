import { MessageCircle, Send } from "lucide-react";
import { buildWhatsAppUrl } from "../data/siteData";
import { sanitizeExternalUrl } from "../lib/dataService";
import { useSiteData } from "../data/siteDataContext";

export default function FloatingContactButtons() {
  const { data } = useSiteData();
  const { contactConfig } = data;
  const whatsappUrl = buildWhatsAppUrl(
    contactConfig.whatsappNumber,
    contactConfig.defaultWhatsAppMessage
  );
  const messengerUrl = sanitizeExternalUrl(contactConfig.messengerUrl) || "#";

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end gap-2.5">
      {/* Facebook Messenger button (above WhatsApp) */}
      <a
        href={messengerUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={contactConfig.floatingMessengerAria}
        title={contactConfig.messengerButtonLabel}
        className="w-12 h-12 rounded-full bg-[#1C1C1C] text-white border border-white/20 shadow-lg flex items-center justify-center hover:border-[var(--site-accent)] hover:text-[var(--site-accent)] hover:-translate-y-0.5 transition-all duration-150"
      >
        <Send className="w-5 h-5" aria-hidden="true" />
      </a>

      {/* WhatsApp button (bottom-right) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={contactConfig.floatingWhatsAppAria}
        title={contactConfig.whatsappButtonLabel}
        className="w-12 h-12 rounded-full bg-[var(--site-accent)] text-white shadow-lg flex items-center justify-center hover:bg-[var(--site-accent-hover)] hover:-translate-y-0.5 transition-all duration-150"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
      </a>
    </div>
  );
}

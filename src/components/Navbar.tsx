import { useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { buildWhatsAppUrl } from "../data/siteData";
import { useSiteData } from "../data/siteDataContext";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data } = useSiteData();
  const { navigation, contactConfig, customization } = data;

  const whatsappUrl = buildWhatsAppUrl(
    contactConfig.whatsappNumber,
    contactConfig.defaultWhatsAppMessage
  );

  const visibleLinks = navigation.links.filter(
    (link) => customization?.visibleSections?.[link.id as keyof typeof customization.visibleSections] !== false
  );

  const scrollToSection = (sectionId: string) => {
    setMobileOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#141414]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          aria-label={navigation.brandAria}
          className="text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[var(--site-accent)] transition-colors"
        >
          {navigation.brandName}
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label={navigation.brandAria}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-white/75"
        >
          {visibleLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToSection(link.id)}
              className="relative py-1 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[var(--site-accent)] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </button>
          ))}

          {/* TEMP: remove before going live */}
          <a
            href="#/admin"
            className="text-xs font-medium text-white/55 hover:text-[var(--site-accent)] transition-colors whitespace-nowrap shrink-0"
          >
            {navigation.tempAdminLabel}
          </a>
        </nav>

        {/* Zone 3: Orange "LET'S TALK" Button (Opens WhatsApp) + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 text-xs sm:text-sm font-bold tracking-wide text-white bg-[var(--site-accent)] rounded-lg hover:bg-[var(--site-accent-hover)] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            {navigation.primaryCtaLabel}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? navigation.menuCloseLabel : navigation.menuOpenLabel}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-[#1C1C1C] border-b border-white/10 px-4 py-4 shadow-xl"
          >
            <div className="flex flex-col gap-1">
              {visibleLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="w-full text-left px-3 py-3 text-base font-medium text-white/90 hover:bg-white/5 hover:text-[var(--site-accent)] rounded-lg transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}

              {/* TEMP: remove before going live */}
              <a
                href="#/admin"
                onClick={() => setMobileOpen(false)}
                className="w-full text-left px-3 py-3 text-sm font-medium text-white/65 hover:bg-white/5 hover:text-[var(--site-accent)] rounded-lg transition-colors"
              >
                {navigation.tempAdminLabel}
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

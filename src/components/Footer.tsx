import { useSiteData } from "../data/siteDataContext";

export default function Footer() {
  const { data } = useSiteData();
  const { footer } = data;

  return (
    <footer className="relative z-20 bg-[#141414] text-white/75 border-t border-white/10 pt-8 pb-28 sm:pb-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="text-center sm:text-left">
          <p className="font-semibold text-white/90">{footer.copyright}</p>
          {footer.noteText && (
            <p className="text-xs text-white/55 mt-1">{footer.noteText}</p>
          )}
        </div>

        <a
          href="#/admin"
          className="inline-flex items-center text-xs sm:text-sm font-medium text-white/70 hover:text-[var(--site-accent)] underline underline-offset-4 transition-colors px-3 py-2 rounded-lg"
        >
          {footer.adminLinkLabel}
        </a>
      </div>
    </footer>
  );
}

import { useEffect } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSiteData } from "../data/siteDataContext";
import InquiryFormCard from "./InquiryFormCard";

interface InquiryModalProps {
  isOpen: boolean;
  selectedApartmentName?: string;
  onClose: () => void;
}

export default function InquiryModal({
  isOpen,
  selectedApartmentName,
  onClose,
}: InquiryModalProps) {
  const { data } = useSiteData();
  const { inquiryForm } = data;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-[#1C1C1C] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-white/15 p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h3
                  id="inquiry-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-white"
                >
                  {inquiryForm.heading}
                </h3>
                <p className="text-xs sm:text-sm text-white/65 mt-1">
                  {inquiryForm.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={inquiryForm.modalCloseLabel}
                className="w-10 h-10 rounded-full bg-[#141414] border border-white/15 text-white flex items-center justify-center hover:border-[var(--site-accent)] transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <InquiryFormCard selectedApartmentName={selectedApartmentName} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

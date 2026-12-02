import { useEffect, useState } from "react";
import { Building2, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useSiteData } from "../data/siteDataContext";
import SectionHeader from "./SectionHeader";

interface ApartmentItem {
  id: string;
  name: string;
  englishName: string;
  size: string;
  tag: string;
  bedrooms: string;
  bathrooms: string;
  kitchen: string;
  drawingArea: string;
  diningArea: string;
  balcony: string;
  summary: string;
  images: string[];
  features: string[];
  ctaLabel: string;
}

interface ApartmentCardProps {
  apartment: ApartmentItem;
  imagePlaceholderText: string;
  prevPhotoLabel: string;
  nextPhotoLabel: string;
  onBookInquiry: (apartmentName: string) => void;
}

function ApartmentCard({
  apartment,
  imagePlaceholderText,
  prevPhotoLabel,
  nextPhotoLabel,
  onBookInquiry,
}: ApartmentCardProps) {
  const rawImages = Array.isArray(apartment.images)
    ? apartment.images.slice(0, 3)
    : [];
  const imageSlots =
    rawImages.length >= 2
      ? rawImages
      : [rawImages[0] || "", rawImages[1] || ""];

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (activeSlide >= imageSlots.length) {
      setActiveSlide(0);
    }
  }, [activeSlide, imageSlots.length]);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + imageSlots.length) % imageSlots.length);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % imageSlots.length);
  };

  const activeImageSrc = imageSlots[activeSlide];

  const specs = [
    { label: "আয়তন", value: apartment.size },
    { label: "বেডরুম", value: apartment.bedrooms },
    { label: "বাথরুম", value: apartment.bathrooms },
    { label: "কিচেন", value: apartment.kitchen },
    {
      label: "ড্রয়িং ও ডাইনিং",
      value: `${apartment.drawingArea} ও ${apartment.diningArea}`,
    },
    { label: "ব্যালকনি", value: apartment.balcony },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#1C1C1C] border border-white/10 rounded-2xl overflow-hidden"
    >
      {/* Left: Gallery Slider (2 default slots, up to 3 images supported) */}
      <div className="lg:col-span-5 bg-[#181818] border-b lg:border-b-0 lg:border-r border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#141414] border border-white/10 flex items-center justify-center">
          {activeImageSrc ? (
            <img
              src={activeImageSrc}
              alt={`${apartment.name} — ${activeSlide + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#222222] border border-white/10 flex items-center justify-center mb-3">
                <Building2
                  className="w-6 h-6 text-[var(--site-accent)]"
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm font-bold text-white mb-1">{apartment.name}</p>
              <p className="text-xs sm:text-sm text-white/60">
                {imagePlaceholderText}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handlePrev}
            aria-label={prevPhotoLabel}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#141414]/85 border border-white/15 text-white flex items-center justify-center hover:border-[var(--site-accent)] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={nextPhotoLabel}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#141414]/85 border border-white/15 text-white flex items-center justify-center hover:border-[var(--site-accent)] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div
          className={`grid gap-3 ${
            imageSlots.length === 3 ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          {imageSlots.map((slotSrc, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveSlide(idx)}
              className={`relative aspect-[4/3] rounded-lg overflow-hidden bg-[#141414] border transition-colors flex flex-col items-center justify-center p-2 text-center cursor-pointer ${
                activeSlide === idx
                  ? "border-[var(--site-accent)]"
                  : "border-white/10 hover:border-white/30"
              }`}
            >
              {slotSrc ? (
                <img
                  src={slotSrc}
                  alt={`${apartment.name} — ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <Building2
                    className="w-4 h-4 text-[var(--site-accent)] mb-1"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] leading-tight text-white/60">
                    {imagePlaceholderText}
                  </span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Apartment Details & Specs */}
      <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--site-accent)] tracking-wide mb-2">
            {apartment.tag}
          </p>

          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              {apartment.name}
            </h3>
            <span className="text-base sm:text-lg font-bold text-[var(--site-accent)] tabular-nums">
              {apartment.size}
            </span>
          </div>

          {apartment.englishName && (
            <p className="text-xs font-medium text-white/55 mb-4">
              {apartment.englishName}
            </p>
          )}

          <p className="text-sm sm:text-base text-white/75 leading-relaxed mb-6">
            {apartment.summary}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-white/10 mb-6">
            {specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-xs text-white/55 mb-0.5">{spec.label}</dt>
                <dd className="text-sm sm:text-base font-semibold text-white">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-white/85 mb-8">
            {apartment.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2">
                <Check
                  className="w-4 h-4 text-[var(--site-accent)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <button
            type="button"
            onClick={() => onBookInquiry(apartment.name)}
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {apartment.ctaLabel}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

interface FlatShowcaseSectionProps {
  sectionNumber?: string;
  onBookInquiry: (apartmentName: string) => void;
}

export default function FlatShowcaseSection({
  sectionNumber,
  onBookInquiry,
}: FlatShowcaseSectionProps) {
  const { data } = useSiteData();
  const { flatSection } = data;
  const apartments = (flatSection.apartments || []) as ApartmentItem[];

  return (
    <section
      id={flatSection.sectionId}
      className="py-16 sm:py-24 bg-[#141414] border-t border-white/10"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SectionHeader
          number={sectionNumber || flatSection.number}
          ghostTitle={flatSection.ghostTitle}
          eyebrow={flatSection.englishSubtitle}
          heading={flatSection.heading}
          subtitle={flatSection.subtitle}
        />

        <div className="space-y-8">
          {apartments.map((apt) => (
            <ApartmentCard
              key={apt.id}
              apartment={apt}
              imagePlaceholderText={flatSection.imagePlaceholderText}
              prevPhotoLabel={flatSection.prevPhotoLabel}
              nextPhotoLabel={flatSection.nextPhotoLabel}
              onBookInquiry={onBookInquiry}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

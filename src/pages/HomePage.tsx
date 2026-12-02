import { useState } from "react";
import { motion } from "motion/react";
import { useSiteData } from "../data/siteDataContext";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import FlatShowcaseSection from "../components/FlatShowcaseSection";
import HowItWorksSection from "../components/HowItWorksSection";
import AboutSection from "../components/AboutSection";
import ContactSection from "../components/ContactSection";
import Footer from "../components/Footer";
import FloatingContactButtons from "../components/FloatingContactButtons";
import InquiryModal from "../components/InquiryModal";

export default function HomePage() {
  const { data } = useSiteData();
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [selectedApartmentName, setSelectedApartmentName] = useState(
    data.flatSection.apartments?.[0]?.name || ""
  );

  const defaultOrder = ["studio-apartment", "how-it-works", "about", "contact"];
  const order = Array.isArray(data.customization?.sectionOrder)
    ? data.customization.sectionOrder
    : defaultOrder;
  const visibleMap = data.customization?.visibleSections || {};

  const activeSections = order.filter(
    (id) => visibleMap[id as keyof typeof visibleMap] !== false
  );

  const openInquiryFor = (aptName?: string) => {
    if (aptName) setSelectedApartmentName(aptName);
    setInquiryModalOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen flex flex-col bg-[#141414] text-white"
    >
      <Navbar />

      <main className="flex-1">
        <HeroSection onOpenInquiry={() => openInquiryFor()} />

        {activeSections.map((sectionId, idx) => {
          const num = `0${idx + 1}.`;
          if (sectionId === "studio-apartment") {
            return (
              <FlatShowcaseSection
                key={sectionId}
                sectionNumber={num}
                onBookInquiry={(name) => openInquiryFor(name)}
              />
            );
          }
          if (sectionId === "how-it-works") {
            return <HowItWorksSection key={sectionId} sectionNumber={num} />;
          }
          if (sectionId === "about") {
            return <AboutSection key={sectionId} sectionNumber={num} />;
          }
          if (sectionId === "contact") {
            return (
              <ContactSection
                key={sectionId}
                sectionNumber={num}
                selectedApartmentName={selectedApartmentName}
              />
            );
          }
          return null;
        })}
      </main>

      <Footer />
      <FloatingContactButtons />

      <InquiryModal
        isOpen={inquiryModalOpen}
        selectedApartmentName={selectedApartmentName}
        onClose={() => setInquiryModalOpen(false)}
      />
    </motion.div>
  );
}

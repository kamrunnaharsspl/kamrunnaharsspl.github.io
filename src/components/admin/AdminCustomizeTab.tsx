import { useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Palette, RotateCcw } from "lucide-react";
import type { SiteDataType } from "../../data/siteDataContext";

interface AdminCustomizeTabProps {
  draft: SiteDataType;
  setDraft: React.Dispatch<React.SetStateAction<SiteDataType>>;
}

const SECTION_LABELS: Record<string, string> = {
  "studio-apartment": "০১. স্টুডিও অ্যাপার্টমেন্ট (৭৫০ স্কয়ার ফিট)",
  "how-it-works": "০২. কীভাবে কাজ করে (৫টি সহজ ধাপে)",
  about: "০৩. পরিচিতি ও SSPL",
  contact: "০৪. যোগাযোগ ও Inquiry ফর্ম",
};

export default function AdminCustomizeTab({
  draft,
  setDraft,
}: AdminCustomizeTabProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const customization = draft.customization || {
    accentColor: "#E8591A",
    animationsEnabled: true,
    sectionOrder: ["studio-apartment", "how-it-works", "about", "contact"],
    visibleSections: {
      "studio-apartment": true,
      "how-it-works": true,
      about: true,
      contact: true,
    },
  };

  const order = customization.sectionOrder || [
    "studio-apartment",
    "how-it-works",
    "about",
    "contact",
  ];

  const moveSection = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const nextOrder = [...order];
    const [moved] = nextOrder.splice(from, 1);
    nextOrder.splice(to, 0, moved);
    setDraft((prev) => ({
      ...prev,
      customization: {
        ...prev.customization,
        sectionOrder: nextOrder,
      },
    }));
  };

  const toggleVisibility = (sectionId: string) => {
    setDraft((prev) => ({
      ...prev,
      customization: {
        ...prev.customization,
        visibleSections: {
          ...prev.customization.visibleSections,
          [sectionId]:
            prev.customization.visibleSections[
              sectionId as keyof typeof prev.customization.visibleSections
            ] === false,
        },
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Section Visibility & Order */}
      <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-white">
            Sections Visibility &amp; Order
          </h3>
          <p className="text-xs text-white/60 mt-0.5">
            প্রতিটি সেকশন দেখান/লুকান এবং ড্র্যাগ বা উপরের/নিচের বাটনে ক্রম পরিবর্তন করুন।
          </p>
        </div>

        <div className="space-y-2.5">
          {order.map((secId, index) => {
            const isVisible =
              customization.visibleSections?.[
                secId as keyof typeof customization.visibleSections
              ] !== false;
            return (
              <div
                key={secId}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== index) {
                    moveSection(dragIndex, index);
                  }
                  setDragIndex(null);
                }}
                className="flex flex-wrap items-center justify-between gap-3 bg-[#141414] border border-white/10 rounded-xl p-3.5"
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="w-4 h-4 text-white/40 cursor-grab" />
                  <span className="text-xs font-bold text-[var(--site-accent)] tabular-nums">
                    0{index + 1}.
                  </span>
                  <span className="text-sm font-semibold text-white">
                    {SECTION_LABELS[secId] || secId}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveSection(index, index - 1)}
                    disabled={index === 0}
                    aria-label="Move up"
                    className="p-2 bg-[#1C1C1C] border border-white/15 rounded-lg text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(index, index + 1)}
                    disabled={index === order.length - 1}
                    aria-label="Move down"
                    className="p-2 bg-[#1C1C1C] border border-white/15 rounded-lg text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleVisibility(secId)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      isVisible
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : "bg-white/5 text-white/55 border-white/15"
                    }`}
                  >
                    {isVisible ? "Visible" : "Hidden"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accent Color & Animation Toggle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[var(--site-accent)]" />
            <h3 className="text-base font-bold text-white">Accent Color</h3>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="color"
              aria-label="Accent color picker"
              value={customization.accentColor || "#E8591A"}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  customization: {
                    ...prev.customization,
                    accentColor: e.target.value,
                  },
                }))
              }
              className="w-12 h-11 rounded-lg bg-[#141414] border border-white/15 cursor-pointer"
            />

            <input
              type="text"
              value={customization.accentColor || "#E8591A"}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  customization: {
                    ...prev.customization,
                    accentColor: e.target.value,
                  },
                }))
              }
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white tabular-nums"
            />

            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  customization: {
                    ...prev.customization,
                    accentColor: "#E8591A",
                  },
                }))
              }
              className="inline-flex items-center gap-1 px-3 py-2.5 text-xs font-semibold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">Site Animations</h3>
            <p className="text-xs text-white/60 mt-1">
              স্ক্রল-রিভিল এবং পেজ অ্যানিমেশন চালু বা বন্ধ করুন।
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                customization: {
                  ...prev.customization,
                  animationsEnabled: !prev.customization.animationsEnabled,
                },
              }))
            }
            className={`self-start px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl border cursor-pointer ${
              customization.animationsEnabled !== false
                ? "bg-[var(--site-accent)] text-white border-[var(--site-accent)]"
                : "bg-[#141414] text-white/75 border-white/15"
            }`}
          >
            {customization.animationsEnabled !== false
              ? "Animations: ON"
              : "Animations: OFF"}
          </button>
        </div>
      </div>
    </div>
  );
}

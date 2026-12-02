import { useState, type ChangeEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type { SiteDataType } from "../../data/siteDataContext";
import { deleteImage, uploadImage } from "../../lib/dataService";

interface AdminApartmentsTabProps {
  draft: SiteDataType;
  setDraft: React.Dispatch<React.SetStateAction<SiteDataType>>;
  onErrorToast: (msg: string, debugMsg?: string) => void;
  onRequestConfirm: (opts: {
    title: string;
    description: string;
    onConfirm: () => void;
  }) => void;
}

export default function AdminApartmentsTab({
  draft,
  setDraft,
  onErrorToast,
  onRequestConfirm,
}: AdminApartmentsTabProps) {
  const apartments = draft.flatSection.apartments || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [newFeature, setNewFeature] = useState("");

  const safeIdx = Math.min(selectedIdx, Math.max(0, apartments.length - 1));
  const current = apartments[safeIdx];

  const updateApartment = (patch: Record<string, unknown>) => {
    setDraft((prev) => {
      const list = [...(prev.flatSection.apartments || [])];
      if (!list[safeIdx]) return prev;
      list[safeIdx] = { ...list[safeIdx], ...patch };
      return {
        ...prev,
        flatSection: {
          ...prev.flatSection,
          apartments: list,
        },
      };
    });
  };

  const handleAddApartment = () => {
    const nextId = `apt_${Date.now()}`;
    setDraft((prev) => {
      const list = [...(prev.flatSection.apartments || [])];
      list.push({
        id: nextId,
        name: "নতুন অ্যাপার্টমেন্ট",
        englishName: "New Apartment",
        size: "৭৫০ স্কয়ার ফিট",
        tag: "Shopno Shohor Properties Limited (SSPL)",
        bedrooms: "বেডরুম ২টি",
        bathrooms: "বাথরুম ২টি",
        kitchen: "কিচেন ১টি",
        drawingArea: "ড্রয়িং এরিয়া",
        diningArea: "ডাইনিং এরিয়া",
        balcony: "ব্যালকনি ১টি",
        summary: "বিস্তারিত বিবরণ লিখুন।",
        images: ["", ""],
        features: [
          "আয়তন ৭৫০ স্কয়ার ফিট",
          "বেডরুম ২টি",
          "বাথরুম ২টি",
          "কিচেন ১টি",
          "ড্রয়িং এরিয়া",
          "ডাইনিং এরিয়া",
          "ব্যালকনি ১টি",
        ],
        ctaLabel: "Booking Inquiry",
      });
      return {
        ...prev,
        flatSection: {
          ...prev.flatSection,
          apartments: list,
        },
      };
    });
    setSelectedIdx(apartments.length);
  };

  const handleDeleteApartment = (idx: number) => {
    const target = apartments[idx];
    if (!target) return;
    onRequestConfirm({
      title: "অ্যাপার্টমেন্ট মুছে ফেলুন",
      description: `আপনি কি নিশ্চিত "${target.name}" মুছে ফেলতে চান?`,
      onConfirm: () => {
        void Promise.all((target.images || []).map((url) => deleteImage(url)));
        setDraft((prev) => {
          const list = [...(prev.flatSection.apartments || [])];
          list.splice(idx, 1);
          return {
            ...prev,
            flatSection: {
              ...prev.flatSection,
              apartments: list,
            },
          };
        });
        setSelectedIdx(0);
      },
    });
  };

  const handleUploadSlot = async (
    slotIdx: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !current) return;
    try {
      const oldUrl = current.images?.[slotIdx] || "";
      const publicUrl = await uploadImage(file, oldUrl, 1600, 200 * 1024);
      const nextImages = [...(current.images || ["", ""])];
      while (nextImages.length <= slotIdx) nextImages.push("");
      nextImages[slotIdx] = publicUrl;
      updateApartment({ images: nextImages.slice(0, 3) });
    } catch (err) {
      const debugMsg =
        err &&
        typeof err === "object" &&
        "debugError" in err &&
        typeof err.debugError === "string"
          ? err.debugError
          : undefined;
      onErrorToast(
        err instanceof Error ? err.message : "ছবি আপলোড করা যায়নি।",
        debugMsg
      );
    }
  };

  const handleRemoveImage = (slotIdx: number) => {
    if (!current) return;
    onRequestConfirm({
      title: "ছবি মুছে ফেলুন",
      description: `আপনি কি নিশ্চিত Image Slot ${slotIdx + 1} এর ছবিটি মুছে ফেলতে চান?`,
      onConfirm: () => {
        const oldUrl = current.images?.[slotIdx] || "";
        if (oldUrl) {
          void deleteImage(oldUrl);
        }
        const nextImages = [...(current.images || ["", ""])];
        nextImages[slotIdx] = "";
        updateApartment({ images: nextImages });
      },
    });
  };

  const handleMoveImage = (from: number, to: number) => {
    if (!current) return;
    const nextImages = [...(current.images || ["", ""])];
    while (nextImages.length < 2) nextImages.push("");
    if (to < 0 || to >= nextImages.length) return;
    const temp = nextImages[from];
    nextImages[from] = nextImages[to];
    nextImages[to] = temp;
    updateApartment({ images: nextImages });
  };

  const handleAddThirdSlot = () => {
    if (!current) return;
    const nextImages = [...(current.images || ["", ""])];
    if (nextImages.length < 3) {
      nextImages.push("");
      updateApartment({ images: nextImages });
    }
  };

  const handleAddFeature = () => {
    if (!current || !newFeature.trim()) return;
    updateApartment({
      features: [...(current.features || []), newFeature.trim()],
    });
    setNewFeature("");
  };

  const handleRemoveFeature = (featIdx: number) => {
    if (!current) return;
    const featText = current.features[featIdx];
    onRequestConfirm({
      title: "ফিচার মুছে ফেলুন",
      description: `আপনি কি নিশ্চিত "${featText}" তালিকা থেকে সরাতে চান?`,
      onConfirm: () => {
        const next = [...current.features];
        next.splice(featIdx, 1);
        updateApartment({ features: next });
      },
    });
  };

  const slots = [...(current?.images || ["", ""])];
  while (slots.length < 2) slots.push("");

  return (
    <div className="space-y-6">
      {/* Apartment Selector + Add New */}
      <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {apartments.map((apt, idx) => (
            <button
              key={apt.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-colors cursor-pointer ${
                safeIdx === idx
                  ? "bg-[var(--site-accent)] text-white border-[var(--site-accent)]"
                  : "bg-[#141414] text-white/75 border-white/15 hover:border-white/40"
              }`}
            >
              {apt.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAddApartment}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[var(--site-accent)]" />
          <span>নতুন অ্যাপার্টমেন্ট যুক্ত করুন</span>
        </button>
      </div>

      {!current ? (
        <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-8 text-center text-white/70">
          কোনো অ্যাপার্টমেন্ট নেই। উপরের বাটন থেকে যুক্ত করুন।
        </div>
      ) : (
        <>
          {/* Editable Apartment Specifications */}
          <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-white">
                Apartment Specifications
              </h3>

              {apartments.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteApartment(safeIdx)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Apartment</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Name (Bangla)
                </label>
                <input
                  type="text"
                  value={current.name}
                  onChange={(e) => updateApartment({ name: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  English Subtitle
                </label>
                <input
                  type="text"
                  value={current.englishName}
                  onChange={(e) => updateApartment({ englishName: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Size (আয়তন)
                </label>
                <input
                  type="text"
                  value={current.size}
                  onChange={(e) => updateApartment({ size: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Bedrooms (বেডরুম)
                </label>
                <input
                  type="text"
                  value={current.bedrooms}
                  onChange={(e) => updateApartment({ bedrooms: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Bathrooms (বাথরুম)
                </label>
                <input
                  type="text"
                  value={current.bathrooms}
                  onChange={(e) => updateApartment({ bathrooms: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Kitchen (কিচেন)
                </label>
                <input
                  type="text"
                  value={current.kitchen}
                  onChange={(e) => updateApartment({ kitchen: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Drawing Area (ড্রয়িং এরিয়া)
                </label>
                <input
                  type="text"
                  value={current.drawingArea}
                  onChange={(e) => updateApartment({ drawingArea: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Dining Area (ডাইনিং এরিয়া)
                </label>
                <input
                  type="text"
                  value={current.diningArea}
                  onChange={(e) => updateApartment({ diningArea: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Balcony (ব্যালকনি)
                </label>
                <input
                  type="text"
                  value={current.balcony}
                  onChange={(e) => updateApartment({ balcony: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/75 mb-1.5">
                Short Description
              </label>
              <textarea
                rows={3}
                value={current.summary}
                onChange={(e) => updateApartment({ summary: e.target.value })}
                className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
              />
            </div>

            {/* Extra Features List (Add/Remove) */}
            <div className="pt-2 border-t border-white/10 space-y-3">
              <label className="block text-xs font-semibold text-white/75">
                Features List
              </label>

              <div className="space-y-2">
                {(current.features || []).map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2"
                  >
                    <span className="text-sm text-white/90">{feat}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(idx)}
                      aria-label={`Remove feature ${feat}`}
                      className="p-1.5 text-white/60 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  placeholder="নতুন ফিচার যোগ করুন..."
                  className="flex-1 px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white placeholder:text-white/35"
                />
                <button
                  type="button"
                  onClick={handleAddFeature}
                  className="px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Up to 3 Image Uploads with Reorder */}
          <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  Apartment Gallery Images (Up to 3)
                </h3>
                <p className="text-xs text-white/60 mt-0.5">
                  খালি স্লটে সাইটে &ldquo;{draft.flatSection.imagePlaceholderText}&rdquo; দেখাবে।
                </p>
              </div>

              {slots.length < 3 && (
                <button
                  type="button"
                  onClick={handleAddThirdSlot}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] cursor-pointer"
                >
                  + 3rd Image Slot
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {slots.slice(0, 3).map((src, idx) => (
                <div
                  key={idx}
                  className="bg-[#141414] border border-white/10 rounded-xl p-3 flex flex-col justify-between gap-3"
                >
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#1C1C1C] flex flex-col items-center justify-center text-xs text-white/50 text-center p-2">
                    {src ? (
                      <img
                        src={src}
                        alt={`Slot ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <Building2 className="w-5 h-5 text-[var(--site-accent)] mb-1" />
                        <span>
                          Slot {idx + 1} · {draft.flatSection.imagePlaceholderText}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveImage(idx, idx - 1)}
                      aria-label="Move left"
                      className="p-2 bg-[#1C1C1C] border border-white/15 rounded-lg text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>

                    <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-white bg-[#1C1C1C] border border-white/15 rounded-lg hover:border-[var(--site-accent)] cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[var(--site-accent)]" />
                      <span>{src ? "Replace" : "Upload"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadSlot(idx, e)}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      disabled={idx === slots.slice(0, 3).length - 1}
                      onClick={() => handleMoveImage(idx, idx + 1)}
                      aria-label="Move right"
                      className="p-2 bg-[#1C1C1C] border border-white/15 rounded-lg text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    {src && (
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label={`Delete slot ${idx + 1}`}
                        className="p-2 text-red-300 bg-[#1C1C1C] border border-white/15 rounded-lg hover:border-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

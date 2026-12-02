import type { SiteDataType } from "../../data/siteDataContext";

interface AdminSiteTextsTabProps {
  draft: SiteDataType;
  setDraft: React.Dispatch<React.SetStateAction<SiteDataType>>;
}

export default function AdminSiteTextsTab({
  draft,
  setDraft,
}: AdminSiteTextsTabProps) {
  return (
    <div className="space-y-6">
      {/* 1. Hero Texts */}
      <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[var(--site-accent)]">
          Hero Section Texts
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Eyebrow Text
            </label>
            <input
              type="text"
              value={draft.hero.eyebrow}
              onChange={(e) =>
                setDraft((p) => ({ ...p, hero: { ...p.hero, eyebrow: e.target.value } }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Role Line
            </label>
            <input
              type="text"
              value={draft.hero.role}
              onChange={(e) =>
                setDraft((p) => ({ ...p, hero: { ...p.hero, role: e.target.value } }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/75 mb-1.5">
            Hero Headline
          </label>
          <input
            type="text"
            value={draft.hero.headline}
            onChange={(e) =>
              setDraft((p) => ({ ...p, hero: { ...p.hero, headline: e.target.value } }))
            }
            className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/75 mb-1.5">
            Hero Sub-line
          </label>
          <input
            type="text"
            value={draft.hero.subline}
            onChange={(e) =>
              setDraft((p) => ({ ...p, hero: { ...p.hero, subline: e.target.value } }))
            }
            className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/75 mb-1.5">
            Hero Feature Summary Line
          </label>
          <input
            type="text"
            value={draft.hero.featureSummaryLine}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                hero: { ...p.hero, featureSummaryLine: e.target.value },
              }))
            }
            className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
          />
        </div>
      </div>

      {/* 2. Section Titles & How It Works (5 Steps) */}
      <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[var(--site-accent)]">
          Section Titles &amp; &ldquo;কীভাবে কাজ করে&rdquo; (৫টি ধাপ)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Section 01 Title (Studio Apartment)
            </label>
            <input
              type="text"
              value={draft.flatSection.heading}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  flatSection: { ...p.flatSection, heading: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Section 02 Eyebrow (&ldquo;কীভাবে কাজ করে&rdquo;)
            </label>
            <input
              type="text"
              value={draft.howItWorks.eyebrow}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  howItWorks: { ...p.howItWorks, eyebrow: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Section 02 Heading (&ldquo;৫টি সহজ ধাপে&rdquo;)
            </label>
            <input
              type="text"
              value={draft.howItWorks.heading}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  howItWorks: { ...p.howItWorks, heading: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Section 02 Subtitle
            </label>
            <input
              type="text"
              value={draft.howItWorks.subtitle}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  howItWorks: { ...p.howItWorks, subtitle: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>
        </div>

        {/* All 5 Step Titles & Descriptions */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          {draft.howItWorks.steps.map((step, idx) => (
            <div
              key={step.stepNumber}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#141414] border border-white/10 rounded-xl p-3"
            >
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-[var(--site-accent)] mb-1">
                  Step {step.stepNumber} Title
                </label>
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) =>
                    setDraft((p) => {
                      const next = [...p.howItWorks.steps];
                      next[idx] = { ...next[idx], title: e.target.value };
                      return { ...p, howItWorks: { ...p.howItWorks, steps: next } };
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#1C1C1C] border border-white/15 rounded-lg text-white"
                />
              </div>
              <div className="sm:col-span-8">
                <label className="block text-[11px] font-semibold text-white/60 mb-1">
                  Step {step.stepNumber} Description
                </label>
                <input
                  type="text"
                  value={step.description}
                  onChange={(e) =>
                    setDraft((p) => {
                      const next = [...p.howItWorks.steps];
                      next[idx] = { ...next[idx], description: e.target.value };
                      return { ...p, howItWorks: { ...p.howItWorks, steps: next } };
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#1C1C1C] border border-white/15 rounded-lg text-white"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. About Section & About SSPL */}
      <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[var(--site-accent)]">
          About Kamrun Nahar &amp; About SSPL
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Section 03 Title
            </label>
            <input
              type="text"
              value={draft.aboutSection.heading}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  aboutSection: { ...p.aboutSection, heading: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              SSPL Title
            </label>
            <input
              type="text"
              value={draft.aboutSection.sspl.title}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  aboutSection: {
                    ...p.aboutSection,
                    sspl: { ...p.aboutSection.sspl, title: e.target.value },
                  },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/75 mb-1.5">
            SSPL Description
          </label>
          <textarea
            rows={3}
            value={draft.aboutSection.sspl.description}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                aboutSection: {
                  ...p.aboutSection,
                  sspl: { ...p.aboutSection.sspl, description: e.target.value },
                },
              }))
            }
            className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
          />
        </div>
      </div>

      {/* 4. Form Labels, Success Message & Footer */}
      <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[var(--site-accent)]">
          Contact, Inquiry Form &amp; Footer Texts
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Section 04 Heading
            </label>
            <input
              type="text"
              value={draft.contactSection.heading}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  contactSection: { ...p.contactSection, heading: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Form Heading
            </label>
            <input
              type="text"
              value={draft.inquiryForm.heading}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  inquiryForm: { ...p.inquiryForm, heading: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Form Subtitle
            </label>
            <input
              type="text"
              value={draft.inquiryForm.subtitle}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  inquiryForm: { ...p.inquiryForm, subtitle: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Form Submit Button Text
            </label>
            <input
              type="text"
              value={draft.inquiryForm.submitLabel}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  inquiryForm: { ...p.inquiryForm, submitLabel: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Success Title
            </label>
            <input
              type="text"
              value={draft.inquiryForm.successTitle}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  inquiryForm: { ...p.inquiryForm, successTitle: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Success Description
            </label>
            <input
              type="text"
              value={draft.inquiryForm.successDescription}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  inquiryForm: {
                    ...p.inquiryForm,
                    successDescription: e.target.value,
                  },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Footer Copyright Text
            </label>
            <input
              type="text"
              value={draft.footer.copyright}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  footer: { ...p.footer, copyright: e.target.value },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Footer Small Note Text (Optional)
            </label>
            <input
              type="text"
              value={draft.footer.noteText || ""}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  footer: { ...p.footer, noteText: e.target.value },
                }))
              }
              placeholder="ঐচ্ছিক ছোট নোট..."
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

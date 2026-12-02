import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, RotateCcw } from "lucide-react";
import { buildWhatsAppUrl } from "../data/siteData";
import { useSiteData } from "../data/siteDataContext";

interface InquiryFormCardProps {
  selectedApartmentName?: string;
}

export default function InquiryFormCard({
  selectedApartmentName,
}: InquiryFormCardProps) {
  const { data, submitInquiry } = useSiteData();
  const { inquiryForm, flatSection, contactConfig } = data;
  const apartments = flatSection.apartments || [];
  const defaultApartmentName = apartments[0]?.name || "";

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [flatName, setFlatName] = useState(
    selectedApartmentName || defaultApartmentName
  );
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [saveWarning, setSaveWarning] = useState<{
    message: string;
    debugError?: string;
  } | null>(null);

  useEffect(() => {
    if (selectedApartmentName) {
      setFlatName(selectedApartmentName);
    } else if (!flatName && defaultApartmentName) {
      setFlatName(defaultApartmentName);
    }
  }, [selectedApartmentName, defaultApartmentName, flatName]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedMobile = mobile.trim();
    const trimmedAddress = address.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      nextErrors.name = inquiryForm.validation.nameRequired;
    } else if (trimmedName.length > 100) {
      nextErrors.name = "নাম সর্বোচ্চ ১০০ অক্ষরের মধ্যে হতে হবে।";
    }

    if (!trimmedMobile) {
      nextErrors.mobile = inquiryForm.validation.mobileRequired;
    } else if (!/^\d+$/.test(trimmedMobile)) {
      nextErrors.mobile = "মোবাইল নম্বরে শুধুমাত্র সংখ্যা (0-9) ব্যবহার করুন।";
    } else if (trimmedMobile.length < 10 || trimmedMobile.length > 20) {
      nextErrors.mobile = inquiryForm.validation.mobileInvalid;
    }

    if (!trimmedAddress) {
      nextErrors.address = inquiryForm.validation.addressRequired;
    } else if (trimmedAddress.length > 300) {
      nextErrors.address = "ঠিকানা সর্বোচ্চ ৩০০ অক্ষরের মধ্যে হতে হবে।";
    }

    if (trimmedMessage.length > 1000) {
      nextErrors.message = "বার্তা সর্বোচ্চ ১০০০ অক্ষরের মধ্যে হতে হবে।";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    const chosenFlat = flatName || defaultApartmentName;
    const cleanName = name.trim();
    const cleanMobile = mobile.trim();
    const cleanAddress = address.trim();
    const cleanMessage = message.trim();

    setSubmitting(true);
    setSaveWarning(null);
    try {
      const saveRes = await submitInquiry({
        name: cleanName,
        mobile: cleanMobile,
        address: cleanAddress,
        flat: chosenFlat,
        message: cleanMessage,
      });
      if (!saveRes.ok) {
        setSaveWarning({
          message: saveRes.error || "Inquiry সংরক্ষণ করা যায়নি।",
          debugError: saveRes.debugError,
        });
      }
    } catch (err) {
      setSaveWarning({
        message: "Inquiry সংরক্ষণ করা যায়নি।",
        debugError:
          err &&
          typeof err === "object" &&
          "debugError" in err &&
          typeof err.debugError === "string"
            ? err.debugError
            : err instanceof Error
              ? err.message
              : undefined,
      });
    } finally {
      setSubmitting(false);
    }

    const compiledText = inquiryForm.messageTemplate({
      name: cleanName,
      mobile: cleanMobile,
      address: cleanAddress,
      flatName: chosenFlat,
      message: cleanMessage,
    });

    const waUrl = buildWhatsAppUrl(contactConfig.whatsappNumber, compiledText);
    setSubmittedUrl(waUrl);

    const link = document.createElement("a");
    link.href = waUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setSubmittedUrl(null);
    setSaveWarning(null);
    setName("");
    setMobile("");
    setAddress("");
    setMessage("");
    setErrors({});
  };

  if (submittedUrl) {
    return (
      <div className="bg-[#141414] rounded-2xl border border-[var(--site-accent)]/40 p-6 sm:p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-[var(--site-accent)]/15 text-[var(--site-accent)] flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>

        <h4 className="text-xl font-bold text-white mb-2">
          {inquiryForm.successTitle}
        </h4>
        <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-md mx-auto mb-6">
          {inquiryForm.successDescription}
        </p>

        {saveWarning && (
          <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-3.5 py-2.5 text-left max-w-md mx-auto mb-5">
            <p className="text-xs font-medium text-[#FF8A5B]">
              {saveWarning.message}
            </p>
            {saveWarning.debugError && (
              <p className="mt-1 text-[11px] text-white/50 font-mono break-all">
                {saveWarning.debugError}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={submittedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>{inquiryForm.openWhatsAppCta}</span>
          </a>

          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#1C1C1C] border border-white/15 rounded-xl hover:border-white/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{inquiryForm.resetLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="inquiry-name"
            className="block text-sm font-semibold text-white/90 mb-1.5"
          >
            {inquiryForm.fields.nameLabel}
          </label>
          <input
            id="inquiry-name"
            type="text"
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={inquiryForm.fields.namePlaceholder}
            className="w-full px-4 py-3 text-sm sm:text-base bg-[#141414] border border-white/15 rounded-xl text-white placeholder:text-white/35 focus:border-[var(--site-accent)] transition-colors"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-[#FF8A5B]">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-mobile"
            className="block text-sm font-semibold text-white/90 mb-1.5"
          >
            {inquiryForm.fields.mobileLabel}
          </label>
          <input
            id="inquiry-mobile"
            type="tel"
            inputMode="numeric"
            maxLength={20}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
            placeholder={inquiryForm.fields.mobilePlaceholder}
            className="w-full px-4 py-3 text-sm sm:text-base bg-[#141414] border border-white/15 rounded-xl text-white placeholder:text-white/35 focus:border-[var(--site-accent)] transition-colors tabular-nums"
          />
          {errors.mobile && (
            <p className="mt-1 text-xs font-medium text-[#FF8A5B]">{errors.mobile}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="inquiry-address"
            className="block text-sm font-semibold text-white/90 mb-1.5"
          >
            {inquiryForm.fields.addressLabel}
          </label>
          <input
            id="inquiry-address"
            type="text"
            maxLength={300}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={inquiryForm.fields.addressPlaceholder}
            className="w-full px-4 py-3 text-sm sm:text-base bg-[#141414] border border-white/15 rounded-xl text-white placeholder:text-white/35 focus:border-[var(--site-accent)] transition-colors"
          />
          {errors.address && (
            <p className="mt-1 text-xs font-medium text-[#FF8A5B]">{errors.address}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-flat"
            className="block text-sm font-semibold text-white/90 mb-1.5"
          >
            {inquiryForm.fields.flatLabel}
          </label>
          {apartments.length > 1 ? (
            <select
              id="inquiry-flat"
              value={flatName}
              onChange={(e) => setFlatName(e.target.value)}
              className="w-full px-4 py-3 text-sm sm:text-base bg-[#141414] border border-white/15 rounded-xl text-white focus:border-[var(--site-accent)] transition-colors cursor-pointer"
            >
              {apartments.map((apt) => (
                <option key={apt.id} value={apt.name}>
                  {apt.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="inquiry-flat"
              type="text"
              readOnly
              value={flatName || defaultApartmentName}
              className="w-full px-4 py-3 text-sm sm:text-base bg-[#141414]/60 border border-white/15 rounded-xl text-white/90 cursor-default"
            />
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="inquiry-message"
          className="block text-sm font-semibold text-white/90 mb-1.5"
        >
          {inquiryForm.fields.messageLabel}
        </label>
        <textarea
          id="inquiry-message"
          rows={3}
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={inquiryForm.fields.messagePlaceholder}
          className="w-full px-4 py-3 text-sm sm:text-base bg-[#141414] border border-white/15 rounded-xl text-white placeholder:text-white/35 focus:border-[var(--site-accent)] transition-colors resize-y"
        />
        {errors.message && (
          <p className="mt-1 text-xs font-medium text-[#FF8A5B]">{errors.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 text-sm sm:text-base font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] transition-colors cursor-pointer disabled:opacity-60"
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
        <span>{inquiryForm.submitLabel}</span>
      </button>
    </form>
  );
}

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import defaultSiteData from "./siteData";
import {
  addInquiry,
  deleteInquiry,
  getContent,
  getInquiries,
  resetContent,
  saveContent,
  updateInquiry,
} from "../lib/dataService";

export type SiteDataType = typeof defaultSiteData;

export interface InquiryRecord {
  id: string;
  name: string;
  mobile: string;
  address: string;
  apartmentName: string;
  message: string;
  status: "New" | "Contacted" | "Closed";
  createdAt: string;
}

interface SaveResult {
  ok: boolean;
  error?: string;
}

interface SiteDataContextValue {
  data: SiteDataType;
  inquiries: InquiryRecord[];
  saveSiteContent: (next: SiteDataType) => SaveResult;
  resetSiteContent: () => void;
  submitInquiry: (input: {
    name: string;
    mobile: string;
    address: string;
    apartmentName: string;
    message: string;
  }) => SaveResult;
  modifyInquiry: (id: string, patch: Partial<InquiryRecord>) => SaveResult;
  removeInquiry: (id: string) => SaveResult;
  refreshAll: () => void;
}

function darkenHex(hex: string, amount = 22): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "#D14A0E";
  const num = parseInt(clean, 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0xff) - amount);
  const b = Math.max(0, (num & 0xff) - amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteDataType>(() => getContent());
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() =>
    getInquiries()
  );

  useEffect(() => {
    const accent = data.customization?.accentColor || "#E8591A";
    const hover = darkenHex(accent);
    document.documentElement.style.setProperty("--site-accent", accent);
    document.documentElement.style.setProperty("--site-accent-hover", hover);

    const animEnabled = data.customization?.animationsEnabled !== false;
    if (animEnabled) {
      document.documentElement.classList.remove("no-animations");
    } else {
      document.documentElement.classList.add("no-animations");
    }
  }, [data.customization?.accentColor, data.customization?.animationsEnabled]);

  useEffect(() => {
    const onStorage = () => {
      setData(getContent());
      setInquiries(getInquiries());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const saveSiteContent = (next: SiteDataType): SaveResult => {
    const res = saveContent(next);
    if (res.ok) {
      setData(getContent());
    }
    return res;
  };

  const resetSiteContent = () => {
    const reset = resetContent();
    setData(reset);
  };

  const submitInquiry = (input: {
    name: string;
    mobile: string;
    address: string;
    apartmentName: string;
    message: string;
  }): SaveResult => {
    const res = addInquiry(input);
    if (res.ok && res.inquiries) {
      setInquiries(res.inquiries);
    }
    return { ok: res.ok, error: res.error };
  };

  const modifyInquiry = (
    id: string,
    patch: Partial<InquiryRecord>
  ): SaveResult => {
    const res = updateInquiry(id, patch);
    if (res.ok && res.inquiries) {
      setInquiries(res.inquiries);
    }
    return { ok: res.ok, error: res.error };
  };

  const removeInquiry = (id: string): SaveResult => {
    const res = deleteInquiry(id);
    if (res.ok && res.inquiries) {
      setInquiries(res.inquiries);
    }
    return { ok: res.ok, error: res.error };
  };

  const refreshAll = () => {
    setData(getContent());
    setInquiries(getInquiries());
  };

  const animEnabled = data.customization?.animationsEnabled !== false;

  return (
    <SiteDataContext.Provider
      value={{
        data,
        inquiries,
        saveSiteContent,
        resetSiteContent,
        submitInquiry,
        modifyInquiry,
        removeInquiry,
        refreshAll,
      }}
    >
      <MotionConfig reducedMotion={animEnabled ? "user" : "always"}>
        {children}
      </MotionConfig>
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error("useSiteData must be used inside SiteDataProvider");
  }
  return ctx;
}

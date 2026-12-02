import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import defaultSiteData from "./siteData";
import {
  addInquiry,
  cloneContent,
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
  flat: string;
  message: string;
  status: "new" | "contacted" | "closed";
  created_at: string;
}

interface SaveResult {
  ok: boolean;
  error?: string;
}

interface SiteDataContextValue {
  data: SiteDataType;
  contentLoaded: boolean;
  inquiries: InquiryRecord[];
  saveSiteContent: (next: SiteDataType) => Promise<SaveResult>;
  resetSiteContent: () => Promise<SaveResult>;
  submitInquiry: (input: {
    name: string;
    mobile: string;
    address: string;
    flat: string;
    message: string;
  }) => Promise<SaveResult>;
  modifyInquiry: (
    id: string,
    status: InquiryRecord["status"]
  ) => Promise<SaveResult>;
  removeInquiry: (id: string) => Promise<SaveResult>;
  refreshInquiries: () => Promise<void>;
  refreshAll: () => Promise<void>;
  clearInquiries: () => void;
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
  const [data, setData] = useState<SiteDataType>(() =>
    cloneContent(defaultSiteData)
  );
  const [contentLoaded, setContentLoaded] = useState(false);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);

  useEffect(() => {
    let active = true;
    getContent()
      .then((loaded) => {
        if (active && loaded) {
          setData(loaded);
        }
      })
      .finally(() => {
        if (active) setContentLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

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

  const refreshInquiries = useCallback(async () => {
    const list = await getInquiries();
    setInquiries(list);
  }, []);

  const refreshAll = useCallback(async () => {
    const [nextContent, nextInquiries] = await Promise.all([
      getContent(),
      getInquiries(),
    ]);
    setData(nextContent);
    setInquiries(nextInquiries);
  }, []);

  const clearInquiries = useCallback(() => {
    setInquiries([]);
  }, []);

  const saveSiteContent = async (next: SiteDataType): Promise<SaveResult> => {
    const res = await saveContent(next);
    if (res.ok) {
      setData(cloneContent(next));
    }
    return res;
  };

  const resetSiteContent = async (): Promise<SaveResult> => {
    const res = await resetContent();
    if (res.ok) {
      setData(res.content);
    }
    return { ok: res.ok, error: res.error };
  };

  const submitInquiry = async (input: {
    name: string;
    mobile: string;
    address: string;
    flat: string;
    message: string;
  }): Promise<SaveResult> => {
    const res = await addInquiry(input);
    return { ok: res.ok, error: res.error };
  };

  const modifyInquiry = async (
    id: string,
    status: InquiryRecord["status"]
  ): Promise<SaveResult> => {
    const res = await updateInquiry(id, status);
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    }
    return { ok: res.ok, error: res.error };
  };

  const removeInquiry = async (id: string): Promise<SaveResult> => {
    const res = await deleteInquiry(id);
    if (res.ok) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    }
    return { ok: res.ok, error: res.error };
  };

  const animEnabled = data.customization?.animationsEnabled !== false;

  return (
    <SiteDataContext.Provider
      value={{
        data,
        contentLoaded,
        inquiries,
        saveSiteContent,
        resetSiteContent,
        submitInquiry,
        modifyInquiry,
        removeInquiry,
        refreshInquiries,
        refreshAll,
        clearInquiries,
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

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Settings,
  Sliders,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { buildWhatsAppUrl } from "../data/siteData";
import { useSiteData, type SiteDataType } from "../data/siteDataContext";
import {
  cloneContent,
  deleteImage,
  getLockoutRemainingSeconds,
  getSession,
  login,
  logout,
  onAuthStateChange,
  sanitizeExternalUrl,
  uploadImage,
} from "../lib/dataService";
import ConfirmModal from "../components/ConfirmModal";
import Footer from "../components/Footer";
import AdminApartmentsTab from "../components/admin/AdminApartmentsTab";
import AdminSiteTextsTab from "../components/admin/AdminSiteTextsTab";
import AdminCustomizeTab from "../components/admin/AdminCustomizeTab";
import AdminInquiriesTab from "../components/admin/AdminInquiriesTab";
import AdminSettingsTab from "../components/admin/AdminSettingsTab";

type AdminTab =
  | "overview"
  | "profile"
  | "apartment"
  | "contact"
  | "texts"
  | "images"
  | "customize"
  | "inquiries"
  | "settings";

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile", icon: User },
  { id: "apartment", label: "Studio Apartment", icon: Building2 },
  { id: "contact", label: "Contact & Social", icon: Phone },
  { id: "texts", label: "Site Texts", icon: FileText },
  { id: "images", label: "Images", icon: ImageIcon },
  { id: "customize", label: "Customize Sections", icon: Sliders },
  { id: "inquiries", label: "Inquiries", icon: Inbox },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AdminPage() {
  const {
    data,
    contentLoaded,
    inquiries,
    inquiriesError,
    saveSiteContent,
    resetSiteContent,
    modifyInquiry,
    removeInquiry,
    refreshInquiries,
    refreshAll,
    clearInquiries,
  } = useSiteData();
  const { adminPage } = data;

  // Inject <meta name="robots" content="noindex"> on admin pages
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  // Supabase Auth & Lockout State
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginDebugError, setLoginDebugError] = useState("");
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(() =>
    getLockoutRemainingSeconds()
  );

  // Dashboard State
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [draft, setDraft] = useState<SiteDataType>(() => cloneContent(data));
  const [saving, setSaving] = useState(false);
  const hasSyncedLoadedData = useRef(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
    debugText?: string;
  } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: () => {},
  });

  // Contact extra social link input
  const [newSocialLabel, setNewSocialLabel] = useState("");
  const [newSocialUrl, setNewSocialUrl] = useState("");

  useEffect(() => {
    let mounted = true;
    getSession()
      .then((session) => {
        if (!mounted) return;
        const ok = Boolean(session);
        setAuthenticated(ok);
        if (ok) {
          void refreshInquiries();
        }
      })
      .finally(() => {
        if (mounted) setAuthChecking(false);
      });

    const unsubscribe = onAuthStateChange((session: unknown) => {
      if (!mounted) return;
      const ok = Boolean(session);
      setAuthenticated(ok);
      if (ok) {
        void refreshInquiries();
      } else {
        clearInquiries();
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [refreshInquiries, clearInquiries]);

  useEffect(() => {
    if (contentLoaded && !hasSyncedLoadedData.current) {
      hasSyncedLoadedData.current = true;
      setDraft(cloneContent(data));
    }
  }, [contentLoaded, data]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      const rem = getLockoutRemainingSeconds();
      setLockoutSeconds(rem);
      if (rem <= 0) {
        setLoginError("");
        setLoginDebugError("");
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const showToast = (
    type: "success" | "error",
    text: string,
    debugText?: string
  ) => {
    setToast({ type, text, debugText });
    const duration = type === "error" && debugText ? 7000 : 3500;
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, duration);
  };

  const openConfirm = (opts: {
    title: string;
    description: string;
    onConfirm: () => void;
  }) => {
    setConfirmState({
      isOpen: true,
      title: opts.title,
      description: opts.description,
      onConfirm: () => {
        opts.onConfirm();
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (loggingIn || lockoutSeconds > 0) return;
    setLoggingIn(true);
    try {
      const res = await login(email, password);
      if (res.ok) {
        setLoginError("");
        setLoginDebugError("");
        setDraft(cloneContent(data));
        setAuthenticated(true);
        void refreshInquiries();
      } else {
        setLoginError(res.error || adminPage.invalidCredentialsError);
        setLoginDebugError(
          "debugError" in res && typeof res.debugError === "string"
            ? res.debugError
            : ""
        );
        if (res.locked && res.remainingSeconds) {
          setLockoutSeconds(res.remainingSeconds);
        }
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    clearInquiries();
    setAuthenticated(false);
    setEmail("");
    setPassword("");
    setToast(null);
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await saveSiteContent(draft);
      if (res.ok) {
        showToast("success", adminPage.saveSuccessMessage);
      } else {
        showToast("error", res.error || "সংরক্ষণ করা যায়নি।", res.debugError);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleProfilePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const oldUrl = draft.aboutSection.kamrun.avatarImage || "";
      const publicUrl = await uploadImage(file, oldUrl, 1600, 200 * 1024);
      setDraft((prev) => ({
        ...prev,
        aboutSection: {
          ...prev.aboutSection,
          kamrun: {
            ...prev.aboutSection.kamrun,
            avatarImage: publicUrl,
            showAvatar: true,
          },
        },
      }));
    } catch (err) {
      const debugMsg =
        err &&
        typeof err === "object" &&
        "debugError" in err &&
        typeof err.debugError === "string"
          ? err.debugError
          : undefined;
      showToast(
        "error",
        err instanceof Error ? err.message : "ছবি আপলোড করা যায়নি।",
        debugMsg
      );
    }
  };

  const handleRemoveProfileAvatar = () => {
    openConfirm({
      title: "প্রোফাইল অ্যাভাটার সরান",
      description:
        "আপনি কি নিশ্চিত প্রোফাইল ছবি/অ্যাভাটার মুছে ফেলতে চান? মুছে ফেললে মূল সাইটে অ্যাভাটার দেখানো হবে না।",
      onConfirm: () => {
        const oldUrl = draft.aboutSection.kamrun.avatarImage || "";
        if (oldUrl) {
          void deleteImage(oldUrl);
        }
        setDraft((prev) => ({
          ...prev,
          aboutSection: {
            ...prev.aboutSection,
            kamrun: {
              ...prev.aboutSection.kamrun,
              avatarImage: "",
              showAvatar: false,
            },
          },
        }));
      },
    });
  };

  // --------------------------------------------------------------------------
  // AUTH LOADING / LOGIN VIEW
  // --------------------------------------------------------------------------
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-[var(--site-accent)] animate-spin" />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // LOGIN VIEW
  // --------------------------------------------------------------------------
  if (!authenticated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-screen bg-[#141414] text-white flex flex-col justify-between"
      >
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="max-w-md w-full">
            <a
              href="#/"
              className="inline-flex items-center gap-2 text-sm font-medium text-white/70 hover:text-[var(--site-accent)] transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{adminPage.backHomeLabel}</span>
            </a>

            <div className="bg-[#1C1C1C] rounded-2xl border border-white/10 p-6 sm:p-8 shadow-xl">
              <div className="w-11 h-11 rounded-xl bg-[var(--site-accent)]/15 text-[var(--site-accent)] flex items-center justify-center mb-5">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>

              <p className="text-xs font-bold tracking-[0.15em] text-[var(--site-accent)] mb-1">
                {adminPage.loginKicker}
              </p>
              <h1 className="text-2xl font-extrabold text-white mb-2">
                {adminPage.loginHeading}
              </h1>
              <p className="text-sm text-white/70 leading-relaxed mb-6">
                {adminPage.loginSubtitle}
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-sm font-semibold text-white/90 mb-1.5"
                  >
                    {adminPage.usernameLabel}
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    disabled={lockoutSeconds > 0 || loggingIn}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={adminPage.usernamePlaceholder}
                    className="w-full px-4 py-3 text-sm bg-[#141414] border border-white/15 rounded-xl text-white placeholder:text-white/35 focus:border-[var(--site-accent)] transition-colors disabled:opacity-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-semibold text-white/90 mb-1.5"
                  >
                    {adminPage.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      disabled={lockoutSeconds > 0 || loggingIn}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={adminPage.passwordPlaceholder}
                      className="w-full pl-4 pr-11 py-3 text-sm bg-[#141414] border border-white/15 rounded-xl text-white placeholder:text-white/35 focus:border-[var(--site-accent)] transition-colors disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55 hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {(loginError || lockoutSeconds > 0) && (
                  <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-3.5 py-2.5">
                    <p className="text-xs font-medium text-[#FF8A5B]">
                      {lockoutSeconds > 0
                        ? `লগইন সাময়িকভাবে স্থগিত: ${lockoutSeconds} সেকেন্ড অপেক্ষা করুন।`
                        : loginError}
                    </p>
                    {loginDebugError && (
                      <p className="mt-1 text-[11px] text-white/50 font-mono break-all">
                        {loginDebugError}
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={lockoutSeconds > 0 || loggingIn}
                  className="w-full px-6 py-3.5 text-sm font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loggingIn ? "লগইন হচ্ছে..." : adminPage.loginButtonLabel}
                </button>
              </form>
            </div>
          </div>
        </div>

        <Footer />
      </motion.div>
    );
  }

  // --------------------------------------------------------------------------
  // DASHBOARD VIEW
  // --------------------------------------------------------------------------
  const totalInquiries = inquiries.length;
  const newInquiries = inquiries.filter((i) => i.status === "new").length;
  const liveWaPreview = buildWhatsAppUrl(
    draft.contactConfig.whatsappNumber,
    draft.contactConfig.defaultWhatsAppMessage
  );

  const mobileBottomTabs: AdminTab[] = [
    "overview",
    "apartment",
    "texts",
    "inquiries",
    "settings",
  ];

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-16 bg-[#1C1C1C]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle admin menu"
            className="lg:hidden w-10 h-10 rounded-lg bg-[#141414] border border-white/15 flex items-center justify-center text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div>
            <p className="text-[11px] font-bold tracking-[0.15em] text-[var(--site-accent)]">
              {adminPage.loginKicker}
            </p>
            <h1 className="text-sm sm:text-base font-extrabold text-white leading-tight">
              {adminPage.dashboardTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}</span>
          </button>

          <a
            href="#/"
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{adminPage.viewSiteLabel}</span>
          </a>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white/80 bg-[#141414] border border-white/15 rounded-xl hover:text-[#FF8A5B] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{adminPage.logoutLabel}</span>
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 top-16 z-40 bg-black/75 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        >
          <nav
            onClick={(e) => e.stopPropagation()}
            className="w-72 h-full bg-[#1C1C1C] border-r border-white/10 p-4 space-y-1 overflow-y-auto"
          >
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--site-accent)] text-white"
                      : "text-white/80 hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Green / Error Toast */}
      {toast && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-md">
          <div
            className={`flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-sm font-semibold ${
              toast.type === "success"
                ? "bg-emerald-950/95 border-emerald-500 text-emerald-200"
                : "bg-red-950/95 border-red-500 text-red-200"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p>{toast.text}</p>
              {toast.debugText && (
                <p className="mt-1 text-[11px] font-normal text-white/60 font-mono break-all">
                  {toast.debugText}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Body: Desktop Sidebar + Main Content */}
      <div className="flex-1 flex">
        <aside className="hidden lg:flex w-64 bg-[#1C1C1C] border-r border-white/10 p-4 flex-col gap-1 shrink-0">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--site-accent)] text-white"
                    : "text-white/75 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === "inquiries" && newInquiries > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 tabular-nums">
                    {newInquiries}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <main className="flex-1 p-4 sm:p-8 pb-24 lg:pb-10 max-w-5xl w-full mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-white">
              {SIDEBAR_ITEMS.find((s) => s.id === activeTab)?.label}
            </h2>
          </div>

          {/* 1. OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6">
                  <p className="text-xs text-white/60 mb-1">Total Inquiries</p>
                  <p className="text-3xl font-extrabold text-white tabular-nums">
                    {totalInquiries}
                  </p>
                </div>
                <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6">
                  <p className="text-xs text-white/60 mb-1">New Inquiries</p>
                  <p className="text-3xl font-extrabold text-[var(--site-accent)] tabular-nums">
                    {newInquiries}
                  </p>
                </div>
                <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6">
                  <p className="text-xs text-white/60 mb-1">Active Apartments</p>
                  <p className="text-3xl font-extrabold text-white tabular-nums">
                    {(draft.flatSection.apartments || []).length}
                  </p>
                </div>
              </div>

              <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6">
                <h3 className="text-base font-bold text-white mb-4">
                  Quick Shortcuts
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SIDEBAR_ITEMS.filter((s) => s.id !== "overview").map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className="flex flex-col items-start gap-2.5 p-4 bg-[#141414] border border-white/10 rounded-xl hover:border-[var(--site-accent)] transition-colors text-left cursor-pointer"
                      >
                        <Icon className="w-5 h-5 text-[var(--site-accent)]" />
                        <span className="text-xs sm:text-sm font-semibold text-white">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. PROFILE */}
          {activeTab === "profile" && (
            <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-5">
                {draft.aboutSection.kamrun.showAvatar === false ? (
                  <div className="w-20 h-20 rounded-full bg-[#141414] border border-dashed border-white/25 text-xs text-white/50 flex items-center justify-center text-center px-2">
                    Hidden
                  </div>
                ) : draft.aboutSection.kamrun.avatarImage ? (
                  <img
                    src={draft.aboutSection.kamrun.avatarImage}
                    alt={draft.aboutSection.kamrun.name}
                    className="w-20 h-20 rounded-full object-cover border-2 border-[var(--site-accent)]"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-[#242424] border-2 border-[var(--site-accent)] text-2xl font-extrabold flex items-center justify-center">
                    {draft.aboutSection.kamrun.avatarInitials}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] cursor-pointer">
                    <Upload className="w-4 h-4 text-[var(--site-accent)]" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  {draft.aboutSection.kamrun.showAvatar === false ? (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          aboutSection: {
                            ...p.aboutSection,
                            kamrun: { ...p.aboutSection.kamrun, showAvatar: true },
                          },
                        }))
                      }
                      className="px-3.5 py-2.5 text-xs font-semibold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] cursor-pointer"
                    >
                      Show Initials (KN)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRemoveProfileAvatar}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Avatar</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/75 mb-1.5">
                    Name
                  </label>
                  <input
                    type="text"
                    value={draft.aboutSection.kamrun.name}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, name: e.target.value },
                        navigation: { ...p.navigation, brandName: e.target.value },
                        aboutSection: {
                          ...p.aboutSection,
                          kamrun: { ...p.aboutSection.kamrun, name: e.target.value },
                        },
                      }))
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
                    value={draft.aboutSection.kamrun.role}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        aboutSection: {
                          ...p.aboutSection,
                          kamrun: { ...p.aboutSection.kamrun, role: e.target.value },
                        },
                      }))
                    }
                    className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Short Bio
                </label>
                <textarea
                  rows={3}
                  value={draft.aboutSection.kamrun.shortBio}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutSection: {
                        ...p.aboutSection,
                        kamrun: { ...p.aboutSection.kamrun, shortBio: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Long Bio
                </label>
                <textarea
                  rows={3}
                  value={draft.aboutSection.kamrun.longBio}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutSection: {
                        ...p.aboutSection,
                        kamrun: { ...p.aboutSection.kamrun, longBio: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                />
              </div>
            </div>
          )}

          {/* 3. STUDIO APARTMENT */}
          {activeTab === "apartment" && (
            <AdminApartmentsTab
              draft={draft}
              setDraft={setDraft}
              onErrorToast={(msg, debugMsg) => showToast("error", msg, debugMsg)}
              onRequestConfirm={openConfirm}
            />
          )}

          {/* 4. CONTACT & SOCIAL */}
          {activeTab === "contact" && (
            <div className="space-y-6">
              <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white/75 mb-1.5">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={draft.contactConfig.whatsappNumber}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        contactConfig: {
                          ...p.contactConfig,
                          whatsappNumber: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/75 mb-1.5">
                    Prefilled WhatsApp Message (Bangla)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.contactConfig.defaultWhatsAppMessage}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        contactConfig: {
                          ...p.contactConfig,
                          defaultWhatsAppMessage: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                  />
                </div>

                {/* Live wa.me Preview */}
                <div className="bg-[#141414] border border-white/10 rounded-xl p-4">
                  <p className="text-xs font-semibold text-[var(--site-accent)] mb-1">
                    Live WhatsApp Link Preview
                  </p>
                  <a
                    href={liveWaPreview}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs text-white/80 hover:text-white break-all"
                  >
                    <MessageCircle className="w-4 h-4 text-[var(--site-accent)] shrink-0" />
                    <span>{liveWaPreview}</span>
                  </a>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/75 mb-1.5">
                    Messenger / Facebook Link
                  </label>
                  <input
                    type="url"
                    value={draft.contactConfig.messengerUrl}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        contactConfig: {
                          ...p.contactConfig,
                          messengerUrl: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                  />
                </div>
              </div>

              {/* Optional Extra Social Links */}
              <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-white">
                  Optional Extra Social Links
                </h3>

                {(draft.contactConfig.extraSocialLinks || []).map(
                  (link: { id?: string; label: string; url: string }, idx: number) => (
                    <div
                      key={link.id || idx}
                      className="flex items-center justify-between gap-3 bg-[#141414] border border-white/10 rounded-xl px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">{link.label}</p>
                        <p className="text-xs text-white/55 truncate">{link.url}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: "লিংক মুছে ফেলুন",
                            description: `আপনি কি নিশ্চিত "${link.label}" মুছে ফেলতে চান?`,
                            onConfirm: () => {
                              setDraft((p) => {
                                const next = [...(p.contactConfig.extraSocialLinks || [])];
                                next.splice(idx, 1);
                                return {
                                  ...p,
                                  contactConfig: {
                                    ...p.contactConfig,
                                    extraSocialLinks: next,
                                  },
                                };
                              });
                            },
                          })
                        }
                        className="p-2 text-red-300 hover:bg-red-500/10 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <input
                    type="text"
                    value={newSocialLabel}
                    onChange={(e) => setNewSocialLabel(e.target.value)}
                    placeholder="Label (e.g. LinkedIn)"
                    className="sm:col-span-4 px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                  />
                  <input
                    type="url"
                    value={newSocialUrl}
                    onChange={(e) => setNewSocialUrl(e.target.value)}
                    placeholder="https://..."
                    className="sm:col-span-6 px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const safeUrl = sanitizeExternalUrl(newSocialUrl);
                      if (!newSocialLabel.trim() || !safeUrl) {
                        showToast("error", "সঠিক Label এবং https:// লিংক দিন।");
                        return;
                      }
                      setDraft((p) => ({
                        ...p,
                        contactConfig: {
                          ...p.contactConfig,
                          extraSocialLinks: [
                            ...(p.contactConfig.extraSocialLinks || []),
                            {
                              id: `soc_${Date.now()}`,
                              label: newSocialLabel.trim(),
                              url: safeUrl,
                            },
                          ],
                        },
                      }));
                      setNewSocialLabel("");
                      setNewSocialUrl("");
                    }}
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-4 py-2.5 text-xs font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. SITE TEXTS */}
          {activeTab === "texts" && (
            <AdminSiteTextsTab draft={draft} setDraft={setDraft} />
          )}

          {/* 6. IMAGES (Every image slot on the whole site) */}
          {activeTab === "images" && (
            <div className="space-y-6">
              {/* Profile Image Slot */}
              <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6">
                <h3 className="text-base font-bold text-white mb-4">
                  Profile Photo Slot (Kamrun Nahar)
                </h3>
                <div className="flex flex-wrap items-center gap-4 bg-[#141414] border border-white/10 rounded-xl p-4">
                  {draft.aboutSection.kamrun.avatarImage ? (
                    <img
                      src={draft.aboutSection.kamrun.avatarImage}
                      alt="Profile"
                      className="w-16 h-16 rounded-full object-cover border border-[var(--site-accent)]"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-[#222222] border border-white/15 flex items-center justify-center font-bold">
                      {draft.aboutSection.kamrun.showAvatar === false
                        ? "Hidden"
                        : draft.aboutSection.kamrun.avatarInitials}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1C1C1C] border border-white/15 rounded-lg hover:border-[var(--site-accent)] cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[var(--site-accent)]" />
                      <span>Replace</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {draft.aboutSection.kamrun.showAvatar !== false && (
                      <button
                        type="button"
                        onClick={handleRemoveProfileAvatar}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* All Apartment Image Slots */}
              {(draft.flatSection.apartments || []).map((apt, aptIdx) => {
                const slots = [...(apt.images || ["", ""])];
                while (slots.length < 2) slots.push("");
                return (
                  <div
                    key={apt.id}
                    className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4"
                  >
                    <h3 className="text-base font-bold text-white">
                      {apt.name} — Gallery Slots
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {slots.slice(0, 3).map((src, slotIdx) => (
                        <div
                          key={slotIdx}
                          className="bg-[#141414] border border-white/10 rounded-xl p-3 space-y-3"
                        >
                          <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#1C1C1C] flex items-center justify-center text-xs text-white/55 text-center p-2">
                            {src ? (
                              <img
                                src={src}
                                alt={`${apt.name} ${slotIdx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span>
                                Slot {slotIdx + 1} · {draft.flatSection.imagePlaceholderText}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1C1C1C] border border-white/15 rounded-lg hover:border-[var(--site-accent)] cursor-pointer">
                              <Upload className="w-3.5 h-3.5 text-[var(--site-accent)]" />
                              <span>{src ? "Replace" : "Upload"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = "";
                                  if (!f) return;
                                  try {
                                    const oldUrl = src || "";
                                    const url = await uploadImage(f, oldUrl, 1600, 200 * 1024);
                                    setDraft((p) => {
                                      const list = [...p.flatSection.apartments];
                                      const imgs = [...(list[aptIdx].images || ["", ""])];
                                      imgs[slotIdx] = url;
                                      list[aptIdx] = {
                                        ...list[aptIdx],
                                        images: imgs.slice(0, 3),
                                      };
                                      return {
                                        ...p,
                                        flatSection: { ...p.flatSection, apartments: list },
                                      };
                                    });
                                  } catch (err) {
                                    const debugMsg =
                                      err &&
                                      typeof err === "object" &&
                                      "debugError" in err &&
                                      typeof err.debugError === "string"
                                        ? err.debugError
                                        : undefined;
                                    showToast(
                                      "error",
                                      err instanceof Error ? err.message : "ছবি আপলোড ব্যর্থ।",
                                      debugMsg
                                    );
                                  }
                                }}
                                className="hidden"
                              />
                            </label>
                            {src && (
                              <button
                                type="button"
                                onClick={() =>
                                  openConfirm({
                                    title: "ছবি মুছে ফেলুন",
                                    description: `আপনি কি নিশ্চিত "${apt.name}" এর Slot ${slotIdx + 1} ছবিটি মুছে ফেলতে চান?`,
                                    onConfirm: () => {
                                      void deleteImage(src);
                                      setDraft((p) => {
                                        const list = [...p.flatSection.apartments];
                                        const imgs = [...(list[aptIdx].images || ["", ""])];
                                        imgs[slotIdx] = "";
                                        list[aptIdx] = { ...list[aptIdx], images: imgs };
                                        return {
                                          ...p,
                                          flatSection: { ...p.flatSection, apartments: list },
                                        };
                                      });
                                    },
                                  })
                                }
                                className="p-2 text-red-300 bg-[#1C1C1C] border border-white/15 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 7. CUSTOMIZE SECTIONS */}
          {activeTab === "customize" && (
            <AdminCustomizeTab draft={draft} setDraft={setDraft} />
          )}

          {/* 8. INQUIRIES */}
          {activeTab === "inquiries" && (
            <AdminInquiriesTab
              inquiries={inquiries}
              inquiriesError={inquiriesError}
              onUpdateStatus={async (id, status) => {
                const res = await modifyInquiry(id, status);
                if (res.ok) {
                  showToast("success", adminPage.saveSuccessMessage);
                } else {
                  showToast("error", res.error || "আপডেট করা যায়নি।", res.debugError);
                }
              }}
              onRequestDelete={(inq) =>
                openConfirm({
                  title: "Inquiry মুছে ফেলুন",
                  description: `আপনি কি নিশ্চিত "${inq.name}"-এর Inquiry টি মুছে ফেলতে চান?`,
                  onConfirm: () => {
                    void removeInquiry(inq.id).then((res) => {
                      if (res.ok) {
                        showToast("success", adminPage.saveSuccessMessage);
                      } else {
                        showToast("error", res.error || "মুছে ফেলা যায়নি।", res.debugError);
                      }
                    });
                  },
                })
              }
            />
          )}

          {/* 9. SETTINGS */}
          {activeTab === "settings" && (
            <AdminSettingsTab
              onSaveSuccess={() => showToast("success", adminPage.saveSuccessMessage)}
              onErrorToast={(msg, debugMsg) => showToast("error", msg, debugMsg)}
              onAfterRestore={async () => {
                hasSyncedLoadedData.current = false;
                await refreshAll();
              }}
              onRequestReset={() =>
                openConfirm({
                  title: "ডিফল্টে রিসেট করুন",
                  description:
                    "আপনি কি নিশ্চিত সমস্ত পরিবর্তন মুছে src/data/siteData.js এর ডিফল্ট তথ্যে ফিরে যেতে চান?",
                  onConfirm: () => {
                    void resetSiteContent().then((res) => {
                      if (res.ok) {
                        hasSyncedLoadedData.current = false;
                        void refreshAll();
                        showToast("success", adminPage.saveSuccessMessage);
                      } else {
                        showToast("error", res.error || "রিসেট করা যায়নি।", res.debugError);
                      }
                    });
                  },
                })
              }
            />
          )}

          <div className="mt-12">
            <Footer />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#1C1C1C]/95 backdrop-blur-md border-t border-white/10 px-2 py-1.5 flex items-center justify-around"
      >
        {mobileBottomTabs.map((tabId) => {
          const item = SIDEBAR_ITEMS.find((s) => s.id === tabId)!;
          const Icon = item.icon;
          const active = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => setActiveTab(tabId)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
                active ? "text-[var(--site-accent)]" : "text-white/65"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[64px]">{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        description={confirmState.description}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

import defaultSiteData from "../data/siteData";

const CONTENT_STORAGE_KEY = "kn_sspl_site_content_v2";
const INQUIRIES_STORAGE_KEY = "kn_sspl_inquiries_v2";
const SESSION_STORAGE_KEY = "kn_sspl_admin_session_v2";
const PASSWORD_STORAGE_KEY = "kn_sspl_admin_pass_v2";
const LOCKOUT_STORAGE_KEY = "kn_sspl_admin_lockout_v2";

// TEMP: Preview credentials — will be replaced by Supabase Auth before going live
const DEFAULT_TEMP_USERNAME = "admin";
const DEFAULT_TEMP_PASSWORD = "admin123";
const MAX_WRONG_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30 * 1000;

function mergeDeep(base, override) {
  if (!override || typeof override !== "object" || Array.isArray(override)) {
    return override !== undefined ? override : base;
  }
  const result = { ...base };
  for (const key of Object.keys(override)) {
    const baseVal = result[key];
    const nextVal = override[key];
    if (
      baseVal &&
      typeof baseVal === "object" &&
      !Array.isArray(baseVal) &&
      nextVal &&
      typeof nextVal === "object" &&
      !Array.isArray(nextVal)
    ) {
      result[key] = mergeDeep(baseVal, nextVal);
    } else if (nextVal !== undefined) {
      result[key] = nextVal;
    }
  }
  return result;
}

export function sanitizeExternalUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function cloneContent(content) {
  const copy = JSON.parse(JSON.stringify(content));
  if (copy.inquiryForm) {
    copy.inquiryForm.messageTemplate =
      defaultSiteData.inquiryForm.messageTemplate;
  }
  return copy;
}

export function getContent() {
  try {
    const raw = localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return cloneContent(defaultSiteData);
    const parsed = JSON.parse(raw);
    const merged = mergeDeep(cloneContent(defaultSiteData), parsed);
    if (merged.inquiryForm) {
      merged.inquiryForm.messageTemplate =
        defaultSiteData.inquiryForm.messageTemplate;
    }
    return merged;
  } catch {
    return cloneContent(defaultSiteData);
  }
}

export function saveContent(content) {
  try {
    const toStore = JSON.parse(JSON.stringify(content));
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(toStore));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err &&
      (err.name === "QuotaExceededError" ||
        err.code === 22 ||
        err.code === 1014);
    return {
      ok: false,
      error: isQuota
        ? "ব্রাউজারের স্টোরেজ (localStorage) পূর্ণ হয়ে গেছে। অনুগ্রহ করে কিছু ছবি মুছে বা ছোট ছবি ব্যবহার করে আবার চেষ্টা করুন।"
        : "ডাটা সংরক্ষণ করতে সমস্যা হয়েছে।",
    };
  }
}

export function resetContent() {
  try {
    localStorage.removeItem(CONTENT_STORAGE_KEY);
  } catch {
    // ignore
  }
  return cloneContent(defaultSiteData);
}

export function getInquiries() {
  try {
    const raw = localStorage.getItem(INQUIRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addInquiry(inquiry) {
  try {
    const list = getInquiries();
    const record = {
      id: `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: String(inquiry.name || "").trim(),
      mobile: String(inquiry.mobile || "").trim(),
      address: String(inquiry.address || "").trim(),
      apartmentName: String(inquiry.apartmentName || "").trim(),
      message: String(inquiry.message || "").trim(),
      status: "New",
      createdAt: new Date().toISOString(),
    };
    const next = [record, ...list];
    localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(next));
    return { ok: true, inquiry: record, inquiries: next };
  } catch {
    return { ok: false, error: "Inquiry সংরক্ষণ করা যায়নি।" };
  }
}

export function updateInquiry(id, patch) {
  try {
    const list = getInquiries();
    const next = list.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    );
    localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(next));
    return { ok: true, inquiries: next };
  } catch {
    return { ok: false, error: "Inquiry আপডেট করা যায়নি।" };
  }
}

export function deleteInquiry(id) {
  try {
    const list = getInquiries();
    const next = list.filter((item) => item.id !== id);
    localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(next));
    return { ok: true, inquiries: next };
  } catch {
    return { ok: false, error: "Inquiry মুছে ফেলা যায়নি।" };
  }
}

/**
 * Resizes an uploaded image in the browser to max 1600px wide
 * and compresses to WebP/JPEG (~200KB target) before returning a Data URL.
 */
export async function uploadImage(file, maxWidth = 1600, targetBytes = 200 * 1024) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("অনুগ্রহ করে একটি সঠিক ছবি ফাইল (JPG, PNG, WebP) নির্বাচন করুন।");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("ছবি ফাইলটি পড়া যায়নি।"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("ছবিটি প্রসেস করা যায়নি।"));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const tryEncode = (mime, quality) => canvas.toDataURL(mime, quality);
        const supportsWebp = tryEncode("image/webp", 0.8).startsWith("data:image/webp");
        const mime = supportsWebp ? "image/webp" : "image/jpeg";

        let quality = 0.82;
        let dataUrl = tryEncode(mime, quality);
        // Step down quality until under ~200KB (base64 overhead ~1.37x)
        while (dataUrl.length * 0.73 > targetBytes && quality > 0.3) {
          quality -= 0.12;
          dataUrl = tryEncode(mime, Math.max(0.25, quality));
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

function getLockoutState() {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    return JSON.parse(raw);
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
}

export function getLockoutRemainingSeconds() {
  const state = getLockoutState();
  if (!state.lockedUntil) return 0;
  const remaining = Math.ceil((state.lockedUntil - Date.now()) / 1000);
  return remaining > 0 ? remaining : 0;
}

function getActiveAdminPassword() {
  try {
    const saved = localStorage.getItem(PASSWORD_STORAGE_KEY);
    return saved || DEFAULT_TEMP_PASSWORD;
  } catch {
    return DEFAULT_TEMP_PASSWORD;
  }
}

export function login(username, password) {
  const remaining = getLockoutRemainingSeconds();
  if (remaining > 0) {
    return {
      ok: false,
      locked: true,
      remainingSeconds: remaining,
      error: `অনেকবার ভুল চেষ্টার কারণে ${remaining} সেকেন্ড অপেক্ষা করুন।`,
    };
  }

  const validPass = getActiveAdminPassword();
  if (String(username).trim() === DEFAULT_TEMP_USERNAME && password === validPass) {
    try {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
      localStorage.setItem(SESSION_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    return { ok: true };
  }

  const state = getLockoutState();
  const nextAttempts = (state.attempts || 0) + 1;
  if (nextAttempts >= MAX_WRONG_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    try {
      localStorage.setItem(
        LOCKOUT_STORAGE_KEY,
        JSON.stringify({ attempts: 0, lockedUntil })
      );
    } catch {
      // ignore
    }
    return {
      ok: false,
      locked: true,
      remainingSeconds: 30,
      error: "৫ বার ভুল তথ্য দেওয়ায় ৩০ সেকেন্ডের জন্য লগইন স্থগিত করা হয়েছে।",
    };
  }

  try {
    localStorage.setItem(
      LOCKOUT_STORAGE_KEY,
      JSON.stringify({ attempts: nextAttempts, lockedUntil: 0 })
    );
  } catch {
    // ignore
  }

  return {
    ok: false,
    locked: false,
    attemptsLeft: MAX_WRONG_ATTEMPTS - nextAttempts,
    error: `ভুল Username অথবা Password দেওয়া হয়েছে (${MAX_WRONG_ATTEMPTS - nextAttempts} বার চেষ্টা বাকি)।`,
  };
}

export function isLoggedIn() {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function logout() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function changePassword(currentPassword, newPassword) {
  const active = getActiveAdminPassword();
  if (currentPassword !== active) {
    return { ok: false, error: "বর্তমান Password সঠিক নয়।" };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: "নতুন Password কমপক্ষে ৬ অক্ষরের হতে হবে।" };
  }
  try {
    localStorage.setItem(PASSWORD_STORAGE_KEY, newPassword);
    return { ok: true };
  } catch {
    return { ok: false, error: "Password পরিবর্তন করা যায়নি।" };
  }
}

export function exportBackupJson() {
  return JSON.stringify(
    {
      version: 2,
      exportedAt: new Date().toISOString(),
      content: getContent(),
      inquiries: getInquiries(),
    },
    null,
    2
  );
}

export function restoreBackupJson(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || !parsed.content) {
      return { ok: false, error: "সঠিক ব্যাকআপ JSON ফাইল নয়।" };
    }
    const mergedContent = mergeDeep(defaultSiteData, parsed.content);
    mergedContent.inquiryForm.messageTemplate =
      defaultSiteData.inquiryForm.messageTemplate;
    const saveRes = saveContent(mergedContent);
    if (!saveRes.ok) {
      return { ok: false, error: saveRes.error || "Restore ব্যর্থ হয়েছে।" };
    }

    if (Array.isArray(parsed.inquiries)) {
      localStorage.setItem(
        INQUIRIES_STORAGE_KEY,
        JSON.stringify(parsed.inquiries)
      );
    }
    return { ok: true, content: mergedContent };
  } catch {
    return { ok: false, error: "JSON ফাইল পড়া যায়নি।" };
  }
}

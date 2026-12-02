import defaultSiteData from "../data/siteData";
import { STORAGE_BUCKET, supabase } from "./supabase";

const LOCKOUT_STORAGE_KEY = "kn_sspl_admin_lockout_v1";
const MAX_WRONG_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30 * 1000;
const VALID_INQUIRY_STATUSES = ["new", "contacted", "closed"];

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

export async function getContent() {
  try {
    const { data, error } = await supabase
      .from("site_content")
      .select("data")
      .eq("id", "main")
      .maybeSingle();

    if (error || !data || !data.data) {
      return cloneContent(defaultSiteData);
    }

    const merged = mergeDeep(cloneContent(defaultSiteData), data.data);
    if (merged.inquiryForm) {
      merged.inquiryForm.messageTemplate =
        defaultSiteData.inquiryForm.messageTemplate;
    }
    return merged;
  } catch {
    return cloneContent(defaultSiteData);
  }
}

async function requireActiveSession() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();
  if (error || !session) {
    return null;
  }
  return session;
}

export async function saveContent(newData) {
  try {
    const session = await requireActiveSession();
    if (!session) {
      return { ok: false, error: "অনুগ্রহ করে পুনরায় লগইন করুন।" };
    }

    const cleanData = JSON.parse(JSON.stringify(newData));
    const { error } = await supabase.from("site_content").upsert(
      {
        id: "main",
        data: cleanData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      return {
        ok: false,
        error: "ডাটা সংরক্ষণ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "ডাটা সংরক্ষণ করতে সমস্যা হয়েছে।" };
  }
}

export async function resetContent() {
  const defaults = cloneContent(defaultSiteData);
  const saveRes = await saveContent(defaults);
  if (!saveRes.ok) {
    return { ok: false, error: saveRes.error, content: defaults };
  }
  return { ok: true, content: defaults };
}

function extractBucketFilePath(publicUrl) {
  if (!publicUrl || typeof publicUrl !== "string") return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const pathPart = publicUrl.slice(idx + marker.length).split("?")[0];
  if (!pathPart || pathPart.includes("..")) return null;
  return decodeURIComponent(pathPart);
}

export async function deleteImage(imageUrl) {
  try {
    const filePath = extractBucketFilePath(imageUrl);
    if (!filePath) return { ok: true };

    const session = await requireActiveSession();
    if (!session) {
      return { ok: false, error: "অনুগ্রহ করে পুনরায় লগইন করুন।" };
    }

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([filePath]);

    if (error) {
      return { ok: false, error: "পুরনো ছবিটি স্টোরেজ থেকে সরানো যায়নি।" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "ছবিটি স্টোরেজ থেকে সরানো যায়নি।" };
  }
}

async function compressImageToBlob(file, maxWidth = 1600, targetBytes = 200 * 1024) {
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
          reject(new Error("ছবি কম্প্রেস করা যায়নি।"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const toBlobAsync = (mime, quality) =>
          new Promise((res) => canvas.toBlob((blob) => res(blob), mime, quality));

        (async () => {
          const testWebp = await toBlobAsync("image/webp", 0.8);
          const mime =
            testWebp && testWebp.type === "image/webp" ? "image/webp" : "image/jpeg";
          const ext = mime === "image/webp" ? "webp" : "jpg";

          let quality = 0.82;
          let blob = await toBlobAsync(mime, quality);

          while (blob && blob.size > targetBytes && quality > 0.3) {
            quality -= 0.12;
            blob = await toBlobAsync(mime, Math.max(0.25, quality));
          }

          if (!blob) {
            reject(new Error("ছবি কম্প্রেস করা যায়নি।"));
            return;
          }

          resolve({ blob, mime, ext });
        })().catch(() => reject(new Error("ছবি কম্প্রেস করা যায়নি।")));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Resizes and compresses an uploaded image to max 1600px WebP (~200KB),
 * uploads it to the Supabase `site-images` bucket, removes any replaced old file,
 * and returns the public URL.
 */
export async function uploadImage(
  file,
  oldUrl = "",
  maxWidth = 1600,
  targetBytes = 200 * 1024
) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("অনুগ্রহ করে একটি সঠিক ছবি ফাইল (JPG, PNG, WebP) নির্বাচন করুন।");
  }

  const session = await requireActiveSession();
  if (!session) {
    throw new Error("অনুগ্রহ করে পুনরায় লগইন করুন।");
  }

  const { blob, mime, ext } = await compressImageToBlob(
    file,
    maxWidth,
    targetBytes
  );
  const uniqueSuffix =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const filePath = `uploads/${Date.now()}-${uniqueSuffix}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, blob, {
      contentType: mime,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error("ছবি আপলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
  }

  const { data: publicData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath);

  if (oldUrl) {
    await deleteImage(oldUrl);
  }

  return publicData.publicUrl;
}

export function validateInquiryForm(form) {
  const name = String(form?.name || "").trim();
  const mobile = String(form?.mobile || "").trim();
  const address = String(form?.address || "").trim();
  const flat = String(form?.flat || form?.apartmentName || "").trim();
  const message = String(form?.message || "").trim();

  if (!name) {
    return { ok: false, error: "অনুগ্রহ করে আপনার নাম লিখুন।" };
  }
  if (name.length > 100) {
    return { ok: false, error: "নাম সর্বোচ্চ ১০০ অক্ষরের মধ্যে হতে হবে।" };
  }
  if (!mobile) {
    return { ok: false, error: "অনুগ্রহ করে মোবাইল নম্বর দিন।" };
  }
  if (!/^\d+$/.test(mobile)) {
    return {
      ok: false,
      error: "মোবাইল নম্বরে শুধুমাত্র সংখ্যা (0-9) ব্যবহার করুন।",
    };
  }
  if (mobile.length < 10 || mobile.length > 20) {
    return {
      ok: false,
      error: "সঠিক মোবাইল নম্বর দিন (১০ থেকে ২০ ডিজিট)।",
    };
  }
  if (address.length > 300) {
    return { ok: false, error: "ঠিকানা সর্বোচ্চ ৩০০ অক্ষরের মধ্যে হতে হবে।" };
  }
  if (message.length > 1000) {
    return { ok: false, error: "বার্তা সর্বোচ্চ ১০০০ অক্ষরের মধ্যে হতে হবে।" };
  }

  return {
    ok: true,
    clean: { name, mobile, address, flat, message },
  };
}

export async function addInquiry(form) {
  const validated = validateInquiryForm(form);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  try {
    const { name, mobile, address, flat, message } = validated.clean;
    const { error } = await supabase.from("inquiries").insert([
      {
        name,
        mobile,
        address,
        flat,
        message,
        status: "new",
      },
    ]);

    if (error) {
      return { ok: false, error: "Inquiry সংরক্ষণ করা যায়নি।" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Inquiry সংরক্ষণ করা যায়নি।" };
  }
}

export async function getInquiries() {
  try {
    const session = await requireActiveSession();
    if (!session) return [];

    const { data, error } = await supabase
      .from("inquiries")
      .select("id, name, mobile, address, flat, message, status, created_at")
      .order("created_at", { ascending: false });

    if (error || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

export async function updateInquiry(id, status) {
  const nextStatus =
    typeof status === "string" ? status : String(status?.status || "");
  if (!VALID_INQUIRY_STATUSES.includes(nextStatus)) {
    return { ok: false, error: "সঠিক স্ট্যাটাস নির্বাচন করুন।" };
  }

  try {
    const session = await requireActiveSession();
    if (!session) {
      return { ok: false, error: "অনুগ্রহ করে পুনরায় লগইন করুন।" };
    }

    const { error } = await supabase
      .from("inquiries")
      .update({ status: nextStatus })
      .eq("id", id);

    if (error) {
      return { ok: false, error: "Inquiry আপডেট করা যায়নি।" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Inquiry আপডেট করা যায়নি।" };
  }
}

export async function deleteInquiry(id) {
  try {
    const session = await requireActiveSession();
    if (!session) {
      return { ok: false, error: "অনুগ্রহ করে পুনরায় লগইন করুন।" };
    }

    const { error } = await supabase.from("inquiries").delete().eq("id", id);
    if (error) {
      return { ok: false, error: "Inquiry মুছে ফেলা যায়নি।" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Inquiry মুছে ফেলা যায়নি।" };
  }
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

export async function login(email, password) {
  const remaining = getLockoutRemainingSeconds();
  if (remaining > 0) {
    return {
      ok: false,
      locked: true,
      remainingSeconds: remaining,
      error: `অনেকবার ভুল চেষ্টার কারণে ${remaining} সেকেন্ড অপেক্ষা করুন।`,
    };
  }

  const trimmedEmail = String(email || "").trim();
  if (!trimmedEmail || !password) {
    return {
      ok: false,
      locked: false,
      error: "ইমেইল বা পাসওয়ার্ড ভুল",
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (!error && data.session) {
      try {
        localStorage.removeItem(LOCKOUT_STORAGE_KEY);
      } catch {
        // ignore
      }
      return { ok: true, session: data.session };
    }
  } catch {
    // fall through to failed attempt tracking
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
    error: `ইমেইল বা পাসওয়ার্ড ভুল (${MAX_WRONG_ATTEMPTS - nextAttempts} বার চেষ্টা বাকি)।`,
  };
}

export async function getSession() {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session || null;
  } catch {
    return null;
  }
}

export function onAuthStateChange(callback) {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => subscription.unsubscribe();
}

export async function logout() {
  try {
    await supabase.auth.signOut();
  } catch {
    // ignore
  }
}

export async function changePassword(newPassword, currentPassword = "") {
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" };
  }

  try {
    const session = await requireActiveSession();
    if (!session || !session.user?.email) {
      return { ok: false, error: "অনুগ্রহ করে পুনরায় লগইন করুন।" };
    }

    if (currentPassword) {
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: session.user.email,
        password: currentPassword,
      });
      if (verifyError) {
        return { ok: false, error: "বর্তমান পাসওয়ার্ড সঠিক নয়।" };
      }
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return {
        ok: false,
        error: "পাসওয়ার্ড পরিবর্তন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
      };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "পাসওয়ার্ড পরিবর্তন করা যায়নি।" };
  }
}

export async function exportBackupJson() {
  const [content, inquiries] = await Promise.all([getContent(), getInquiries()]);
  return JSON.stringify(
    {
      version: 3,
      exportedAt: new Date().toISOString(),
      content,
      inquiries,
    },
    null,
    2
  );
}

export async function restoreBackupJson(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || !parsed.content) {
      return { ok: false, error: "সঠিক ব্যাকআপ JSON ফাইল নয়।" };
    }

    const mergedContent = mergeDeep(cloneContent(defaultSiteData), parsed.content);
    if (mergedContent.inquiryForm) {
      mergedContent.inquiryForm.messageTemplate =
        defaultSiteData.inquiryForm.messageTemplate;
    }

    const saveRes = await saveContent(mergedContent);
    if (!saveRes.ok) {
      return { ok: false, error: saveRes.error || "Restore ব্যর্থ হয়েছে।" };
    }

    return { ok: true, content: mergedContent };
  } catch {
    return { ok: false, error: "JSON ফাইল পড়া যায়নি।" };
  }
}

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Download, KeyRound, RotateCcw, Upload } from "lucide-react";
import {
  changePassword,
  exportBackupJson,
  restoreBackupJson,
} from "../../lib/dataService";

interface AdminSettingsTabProps {
  onSaveSuccess: () => void;
  onErrorToast: (msg: string) => void;
  onAfterRestore: () => void;
  onRequestReset: () => void;
}

export default function AdminSettingsTab({
  onSaveSuccess,
  onErrorToast,
  onAfterRestore,
  onRequestReset,
}: AdminSettingsTabProps) {
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const handlePasswordChange = (e: FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      onErrorToast("নতুন Password এবং Confirm Password মিলছে না।");
      return;
    }
    const res = changePassword(currentPass, newPass);
    if (!res.ok) {
      onErrorToast(res.error || "Password পরিবর্তন করা যায়নি।");
      return;
    }
    setCurrentPass("");
    setNewPass("");
    setConfirmPass("");
    onSaveSuccess();
  };

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kamrun-nahar-sspl-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRestoreFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const res = restoreBackupJson(text);
      if (!res.ok) {
        onErrorToast(
          "error" in res && res.error ? res.error : "Restore ব্যর্থ হয়েছে।"
        );
        return;
      }
      onAfterRestore();
      onSaveSuccess();
    } catch {
      onErrorToast("ফাইল পড়া যায়নি।");
    }
  };

  return (
    <div className="space-y-6">
      {/* Change Password */}
      <form
        onSubmit={handlePasswordChange}
        className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[var(--site-accent)]" />
          <h3 className="text-base font-bold text-white">
            Change Admin Password (Preview)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              বর্তমান Password
            </label>
            <input
              type="password"
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              নতুন Password (কমপক্ষে ৬ অক্ষর)
            </label>
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1.5">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)] cursor-pointer"
        >
          Password পরিবর্তন করুন
        </button>
      </form>

      {/* Backup & Restore */}
      <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white">Backup &amp; Restore (JSON)</h3>
        <p className="text-xs sm:text-sm text-white/65">
          সমস্ত ওয়েবসাইট কনটেন্ট ও সংরক্ষিত Inquiry ব্যাকআপ ফাইল হিসেবে ডাউনলোড করুন অথবা আগের ব্যাকআপ ফাইল থেকে ফিরিয়ে আনুন।
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] cursor-pointer"
          >
            <Download className="w-4 h-4 text-[var(--site-accent)]" />
            <span>Backup (Download JSON)</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#141414] border border-white/15 rounded-xl hover:border-[var(--site-accent)] cursor-pointer">
            <Upload className="w-4 h-4 text-[var(--site-accent)]" />
            <span>Restore (Upload JSON)</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreFile}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Reset to Defaults */}
      <div className="bg-[#1C1C1C] border border-red-500/25 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white">Reset to Defaults</h3>
          <p className="text-xs sm:text-sm text-white/65 mt-1">
            Admin-এ করা সব পরিবর্তন মুছে src/data/siteData.js এর ডিফল্ট তথ্যে ফিরে যান।
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestReset}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl hover:bg-red-500/20 shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Defaults</span>
        </button>
      </div>
    </div>
  );
}

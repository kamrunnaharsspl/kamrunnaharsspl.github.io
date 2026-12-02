import { useState } from "react";
import {
  Download,
  Eye,
  Inbox,
  MessageCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { buildWhatsAppUrl } from "../../data/siteData";
import type {
  InquiriesLoadError,
  InquiryRecord,
} from "../../data/siteDataContext";

interface AdminInquiriesTabProps {
  inquiries: InquiryRecord[];
  inquiriesError?: InquiriesLoadError | null;
  onUpdateStatus: (id: string, status: InquiryRecord["status"]) => Promise<void> | void;
  onRequestDelete: (inquiry: InquiryRecord) => void;
}

function escapeCsvCell(value: string): string {
  const str = String(value || "").replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatCustomerWhatsApp(mobile: string, name: string, flatName: string): string {
  let digits = String(mobile || "").replace(/\D/g, "");
  if (digits.startsWith("01") && digits.length === 11) {
    digits = `88${digits}`;
  }
  const msg = `আসসালামু আলাইকুম ${name}, SSPL-এর "${flatName}" নিয়ে আপনার Inquiry-এর প্রেক্ষিতে যোগাযোগ করছি।`;
  return buildWhatsAppUrl(digits, msg);
}

const STATUS_LABELS: Record<InquiryRecord["status"], string> = {
  new: "New",
  contacted: "Contacted",
  closed: "Closed",
};

export default function AdminInquiriesTab({
  inquiries,
  inquiriesError,
  onUpdateStatus,
  onRequestDelete,
}: AdminInquiriesTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryRecord["status"]>("all");
  const [activeDetail, setActiveDetail] = useState<InquiryRecord | null>(null);

  const filtered = inquiries.filter((item) => {
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.mobile.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q) ||
      (item.flat || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleExportCsv = () => {
    const headers = ["ID", "Name", "Mobile", "Address", "Flat", "Message", "Status", "Date"];
    const rows = filtered.map((item) => [
      escapeCsvCell(item.id),
      escapeCsvCell(item.name),
      escapeCsvCell(item.mobile),
      escapeCsvCell(item.address),
      escapeCsvCell(item.flat),
      escapeCsvCell(item.message),
      escapeCsvCell(STATUS_LABELS[item.status] || item.status),
      escapeCsvCell(new Date(item.created_at).toLocaleString("en-GB")),
    ]);
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sspl-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const statusStyles: Record<InquiryRecord["status"], string> = {
    new: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    contacted: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    closed: "bg-white/10 text-white/65 border-white/20",
  };

  return (
    <div className="space-y-5">
      {/* Search, Filter & Export Bar */}
      <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, মোবাইল বা ঠিকানা দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#141414] border border-white/15 rounded-xl text-white placeholder:text-white/35 focus:border-[var(--site-accent)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "new", "contacted", "closed"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                statusFilter === status
                  ? "bg-[var(--site-accent)] text-white border-[var(--site-accent)]"
                  : "bg-[#141414] text-white/75 border-white/15 hover:border-white/35"
              }`}
            >
              {status === "all" ? "All" : STATUS_LABELS[status]}
            </button>
          ))}

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#141414] border border-white/15 rounded-lg hover:border-[var(--site-accent)] disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--site-accent)]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Inquiries Load Error */}
      {inquiriesError && (
        <div className="bg-red-500/10 border border-red-500/25 rounded-2xl px-4 py-3">
          <p className="text-sm font-medium text-[#FF8A5B]">
            {inquiriesError.message}
          </p>
          {inquiriesError.debugError && (
            <p className="mt-1 text-[11px] text-white/55 font-mono break-all">
              {inquiriesError.debugError}
            </p>
          )}
        </div>
      )}

      {/* List or Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#141414] border border-white/10 text-[var(--site-accent)] flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">
            কোনো Inquiry পাওয়া যায়নি
          </h3>
          <p className="text-sm text-white/65 max-w-md mx-auto">
            ওয়েবসাইটের Booking Inquiry ফর্ম থেকে পাঠানো প্রতিটি রিকোয়েস্ট স্বয়ংক্রিয়ভাবে এখানে সংরক্ষিত হবে।
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h4 className="text-base font-bold text-white">{item.name}</h4>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                      statusStyles[item.status] || statusStyles.new
                    }`}
                  >
                    {STATUS_LABELS[item.status] || item.status}
                  </span>
                  <span className="text-xs text-white/50 tabular-nums">
                    {new Date(item.created_at).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>

                <p className="text-sm text-white/80 tabular-nums">
                  {item.mobile}
                  {item.address ? ` · ${item.address}` : ""}
                </p>
                <p className="text-xs text-[var(--site-accent)] font-medium">
                  {item.flat}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Status"
                  value={item.status}
                  onChange={(e) =>
                    onUpdateStatus(item.id, e.target.value as InquiryRecord["status"])
                  }
                  className="px-3 py-2 text-xs font-semibold bg-[#141414] border border-white/15 rounded-lg text-white cursor-pointer"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>

                <button
                  type="button"
                  onClick={() => setActiveDetail(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#141414] border border-white/15 rounded-lg hover:border-white/40 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Details</span>
                </button>

                <a
                  href={formatCustomerWhatsApp(item.mobile, item.name, item.flat)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[var(--site-accent)] rounded-lg hover:bg-[var(--site-accent-hover)] whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp এ উত্তর দিন</span>
                </a>

                <button
                  type="button"
                  onClick={() => onRequestDelete(item)}
                  aria-label="Delete inquiry"
                  className="p-2 text-white/65 bg-[#141414] border border-white/15 rounded-lg hover:text-red-400 hover:border-red-400/50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {activeDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setActiveDetail(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#1C1C1C] border border-white/15 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[var(--site-accent)]">
                  INQUIRY DETAILS
                </p>
                <h3 className="text-xl font-bold text-white mt-0.5">
                  {activeDetail.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDetail(null)}
                className="w-9 h-9 rounded-full bg-[#141414] border border-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="space-y-3 text-sm border-y border-white/10 py-4">
              <div>
                <dt className="text-xs text-white/55">মোবাইল</dt>
                <dd className="font-semibold text-white tabular-nums">{activeDetail.mobile}</dd>
              </div>
              <div>
                <dt className="text-xs text-white/55">ঠিকানা</dt>
                <dd className="font-semibold text-white">
                  {activeDetail.address || "উল্লেখ করা হয়নি"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/55">অ্যাপার্টমেন্ট</dt>
                <dd className="font-semibold text-[var(--site-accent)]">
                  {activeDetail.flat}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/55">বার্তা</dt>
                <dd className="text-white/85 whitespace-pre-wrap">
                  {activeDetail.message || "কোনো বার্তা লেখা হয়নি।"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/55">তারিখ ও সময়</dt>
                <dd className="text-white/75 tabular-nums">
                  {new Date(activeDetail.created_at).toLocaleString("en-GB")}
                </dd>
              </div>
            </dl>

            <div className="flex items-center justify-end gap-3">
              <a
                href={formatCustomerWhatsApp(
                  activeDetail.mobile,
                  activeDetail.name,
                  activeDetail.flat
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[var(--site-accent)] rounded-xl hover:bg-[var(--site-accent-hover)]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp এ উত্তর দিন</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

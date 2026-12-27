import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import Wrapper from "../components/Wrapper";
import paymentService from "../services/payment.service";
import { extractErrorMessage } from "../hooks/useAuthActions";
import type { BankTransferClaim, PaymentBuyer, PaymentOrderItem } from "../types/payment";

type FilterStatus = "all" | "pending" | "submitted" | "confirmed" | "rejected" | "cancelled";

const amount = (value: number | string, currency = "NGN") => {
  const numeric = Number(value);
  return Number.isFinite(numeric)
    ? new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(numeric)
    : `${currency} ${value}`;
};
const buyer = (claim: BankTransferClaim): PaymentBuyer | null =>
  claim.buyer && typeof claim.buyer === "object" ? claim.buyer : null;
const orderRef = (claim: BankTransferClaim) =>
  claim.order?.orderNumber || claim.order?.reference || claim.order?._id || claim.orderId || "—";
const status = (claim: BankTransferClaim) =>
  String(claim.paymentStatus || claim.status || "pending").toLowerCase();
const statusStyle = (value: string) =>
  ["confirmed", "paid", "completed"].includes(value)
    ? "bg-[#E7F5EA] text-[#2F7A3D]"
    : ["rejected", "cancelled", "failed"].includes(value)
      ? "bg-[#FDECEC] text-[#C22525]"
      : "bg-[#FFF4D9] text-[#A86B00]";
const date = (value?: string) => (value ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—");
const itemLabel = (item: PaymentOrderItem) => item.name || item.title || item.product?.name || item.product?.title || "Item";

const AdminPayments = () => {
  const [claims, setClaims] = useState<BankTransferClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [selected, setSelected] = useState<BankTransferClaim | null>(null);
  const [action, setAction] = useState<"confirm" | "reject" | "note" | null>(null);
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const result = await paymentService.getAdminTransfers();
      setClaims(result.transfers);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load payment submissions."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => claims.filter((claim) => {
    const current = status(claim);
    const matchesStatus = filter === "all" || current === filter || (filter === "pending" && ["pending", "submitted"].includes(current));
    const haystack = [claim.reference, orderRef(claim), buyer(claim)?.name, buyer(claim)?.email, buyer(claim)?.phoneNumber].join(" ").toLowerCase();
    return matchesStatus && haystack.includes(query.toLowerCase().trim());
  }), [claims, filter, query]);

  const openAction = (claim: BankTransferClaim, next: "confirm" | "reject" | "note") => {
    setSelected(claim); setAction(next); setNote(claim.adminNote || claim.reviewNote || ""); setReason(claim.rejectionReason || ""); setFeedback(null);
  };
  const submitAction = async () => {
    if (!selected || !action) return;
    if (action === "reject" && !reason.trim()) return setFeedback({ type: "error", text: "A rejection reason is required." });
    setBusy(true); setFeedback(null);
    try {
      if (action === "confirm") await paymentService.confirmAdminTransfer(selected.reference, { adminNote: note.trim() || undefined });
      if (action === "reject") await paymentService.rejectAdminTransfer(selected.reference, { reason: reason.trim(), adminNote: note.trim() || undefined });
      if (action === "note") {
        await paymentService.getAdminTransfer(selected.reference);
        setFeedback({ type: "error", text: "The current backend does not expose a note-only endpoint." });
        return;
      }
      setSelected(null); setAction(null); setFeedback({ type: "success", text: `Payment ${action === "confirm" ? "confirmed" : "rejected"} successfully.` });
      await load(true);
    } catch (err) {
      setFeedback({ type: "error", text: extractErrorMessage(err, `Unable to ${action} this payment.`) });
    } finally { setBusy(false); }
  };

  return <Wrapper>
    <section className="w-full pb-8">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-xl font-semibold text-[#2B2B2B]">Payment review</h1><p className="mt-1 text-sm text-[#777]">Verify bank-transfer submissions before orders enter processing.</p></div>
        <button type="button" onClick={() => void load(true)} disabled={refreshing} className="inline-flex items-center justify-center gap-2 rounded-md border border-[#2F7A3D]/30 px-3.5 py-2 text-sm font-medium text-[#2F7A3D] disabled:opacity-60"><RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> Refresh</button>
      </div>
      {feedback && (() => { const FeedbackIcon = feedback.type === "success" ? CheckCircle2 : AlertCircle; return <div className={`mb-4 flex items-center gap-2 rounded-md border px-3 py-2.5 text-sm ${feedback.type === "success" ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"}`}><FeedbackIcon size={16} />{feedback.text}<button className="ml-auto" onClick={() => setFeedback(null)} aria-label="Dismiss message"><X size={15} /></button></div>; })()}
      {error && <div className="mb-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"><AlertCircle size={16} />{error}<button type="button" onClick={() => void load()} className="ml-auto font-semibold underline">Retry</button></div>}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4"><Stat label="All submissions" value={claims.length} /><Stat label="Pending review" value={claims.filter((c) => ["pending", "submitted"].includes(status(c))).length} accent /><Stat label="Confirmed" value={claims.filter((c) => status(c) === "confirmed").length} /><Stat label="Rejected" value={claims.filter((c) => status(c) === "rejected").length} /></div>
      <div className="overflow-hidden rounded-lg border border-[#EEEEEE] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
        <div className="flex flex-col gap-3 border-b border-[#F0F0F0] p-4 lg:flex-row lg:items-center"><div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]" /><input aria-label="Search buyer, order or reference" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search buyer, order or transfer reference" className="h-10 w-full rounded-md border border-[#D9D9D9] pl-9 pr-3 text-sm outline-none focus:border-[#2F7A3D]" /></div><div className="relative"><select aria-label="Filter by payment status" value={filter} onChange={(e) => setFilter(e.target.value as FilterStatus)} className="h-10 min-w-[170px] appearance-none rounded-md border border-[#D9D9D9] bg-white px-3 pr-9 text-sm outline-none focus:border-[#2F7A3D]"><option value="all">All statuses</option><option value="pending">Pending review</option><option value="confirmed">Confirmed</option><option value="rejected">Rejected</option><option value="cancelled">Cancelled</option></select><ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#777]" /></div></div>
        {loading ? <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-[#777]"><Loader2 size={18} className="animate-spin text-[#2F7A3D]" />Loading payment submissions...</div> : filtered.length === 0 ? <div className="px-5 py-16 text-center text-sm text-[#777]">No payment submissions match these filters.</div> : <div className="overflow-x-auto"><table className="w-full min-w-[1050px] border-collapse"><thead><tr className="border-b border-[#F0F0F0] text-left text-xs font-medium text-[#8A8A8A]"><th className="px-4 py-3">Buyer / order</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Transfer reference</th><th className="px-4 py-3">Submitted</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody>{filtered.map((claim) => { const b = buyer(claim); const current = status(claim); return <tr key={claim.reference} className="border-b border-[#F5F5F5] last:border-b-0"><td className="px-4 py-4"><p className="text-sm font-medium text-[#2B2B2B]">{b?.name || claim.buyerId || "Unknown buyer"}</p><p className="mt-1 text-xs text-[#8A8A8A]">Order {orderRef(claim)}</p></td><td className="px-4 py-4 text-xs text-[#555]"><p>{b?.email || "—"}</p><p className="mt-1">{b?.phoneNumber || "—"}</p></td><td className="px-4 py-4 text-sm font-medium text-[#2B2B2B]">{amount(claim.amount, claim.currency)}</td><td className="max-w-[190px] break-all px-4 py-4 text-xs text-[#555]">{claim.reference}</td><td className="px-4 py-4 text-xs text-[#555]">{date(claim.createdAt)}</td><td className="px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(current)}`}>{current}</span></td><td className="px-4 py-4 text-right"><div className="flex justify-end gap-2"><button type="button" onClick={() => openAction(claim, "note")} className="rounded-md border border-[#D9D9D9] px-2.5 py-2 text-xs font-medium text-[#555] hover:bg-gray-50">Details</button>{["pending", "submitted"].includes(current) && <><button type="button" onClick={() => openAction(claim, "confirm")} className="rounded-md bg-[#2F7A3D] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#256331]">Confirm</button><button type="button" onClick={() => openAction(claim, "reject")} className="rounded-md bg-[#FFF0F0] px-2.5 py-2 text-xs font-semibold text-[#C22525] hover:bg-[#FDECEC]">Reject</button></>}</div></td></tr>;})}</tbody></table></div>}
      </div>
    </section>
    {selected && action && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4" onClick={() => !busy && (setSelected(null), setAction(null))}><div className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-lg bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><h2 className="text-base font-semibold text-[#2B2B2B]">{action === "confirm" ? "Confirm payment" : action === "reject" ? "Reject payment" : "Payment details"}</h2><p className="mt-1 text-sm text-[#777]">Order {orderRef(selected)} · {amount(selected.amount, selected.currency)}</p></div><button type="button" disabled={busy} onClick={() => { setSelected(null); setAction(null); }} aria-label="Close payment dialog"><X size={18} className="text-[#777]" /></button></div><div className="mt-5 grid grid-cols-2 gap-3 rounded-md bg-[#F7FAF7] p-3 text-sm"><div><p className="text-xs text-[#888]">Buyer</p><p className="font-medium">{buyer(selected)?.name || "Unknown buyer"}</p></div><div><p className="text-xs text-[#888]">Email</p><p className="break-all font-medium">{buyer(selected)?.email || "—"}</p></div><div><p className="text-xs text-[#888]">Phone</p><p className="font-medium">{buyer(selected)?.phoneNumber || "—"}</p></div><div><p className="text-xs text-[#888]">Submitted</p><p className="font-medium">{date(selected.createdAt)}</p></div></div><div className="mt-4 rounded-md border border-[#EEEEEE] p-3 text-sm"><p className="font-semibold text-[#2B2B2B]">Transfer reference</p><p className="mt-1 break-all text-[#666]">{selected.reference}</p>{(selected.proofOfPaymentUrl || selected.proofUrl || selected.proofOfPayment) && <a className="mt-3 inline-flex items-center gap-2 font-medium text-[#2F7A3D] underline" href={selected.proofOfPaymentUrl || selected.proofUrl || selected.proofOfPayment} target="_blank" rel="noreferrer"><FileText size={15} />View proof of payment <ExternalLink size={13} /></a>}{selected.items?.length ? <ul className="mt-3 list-disc pl-5 text-[#555]">{selected.items.map((item, index) => <li key={`${itemLabel(item)}-${index}`}>{itemLabel(item)}{item.quantity ? ` × ${item.quantity}` : ""}</li>)}</ul> : null}</div>{action !== "note" && <><label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-[#555]">{action === "reject" ? "Rejection reason" : "Admin note"}{action === "reject" && <span className="text-red-600"> *</span>}<textarea value={action === "reject" ? reason : note} onChange={(e) => action === "reject" ? setReason(e.target.value) : setNote(e.target.value)} rows={3} placeholder={action === "reject" ? "Explain why this payment could not be verified" : "Optional note for the payment record"} disabled={busy} className="mt-1.5 w-full rounded-md border border-[#D1D5DB] p-3 text-sm outline-none focus:border-[#2F7A3D]" /></label><div className="mt-5 flex justify-end gap-3"><button type="button" onClick={() => { setSelected(null); setAction(null); }} disabled={busy} className="rounded-md bg-[#EAEAEA] px-4 py-2.5 text-sm font-medium text-[#555]">Cancel</button><button type="button" onClick={() => void submitAction()} disabled={busy} className={`inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60 ${action === "reject" ? "bg-[#C22525]" : "bg-[#2F7A3D]"}`}>{busy && <Loader2 size={15} className="animate-spin" />}{action === "reject" ? "Reject payment" : "Confirm payment"}</button></div></>}{action === "note" && <button type="button" onClick={() => { setSelected(null); setAction(null); }} className="mt-5 rounded-md bg-[#2F7A3D] px-4 py-2.5 text-sm font-medium text-white">Close details</button>}{feedback?.type === "error" && <p className="mt-3 text-xs text-red-600">{feedback.text}</p>}</div></div>}
  </Wrapper>;
};

const Stat = ({ label, value, accent = false }: { label: string; value: number; accent?: boolean }) => <div className="rounded-lg border border-[#EEEEEE] bg-white p-4"><p className="text-xs text-[#888]">{label}</p><p className={`mt-1 text-2xl font-semibold ${accent ? "text-[#F2762E]" : "text-[#2B2B2B]"}`}>{value}</p></div>;

export default AdminPayments;

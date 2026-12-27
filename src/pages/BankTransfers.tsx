import { useState } from "react";
import { AlertCircle, CheckCircle2, Clock3, Landmark, Loader2, RefreshCw, X } from "lucide-react";
import Wrapper from "../components/Wrapper";
import Notifications from "./Notifications";
import useBankTransfers from "../hooks/useBankTransfers";
import { extractErrorMessage } from "../hooks/useAuthActions";
import type { BankTransferClaim, PaymentBuyer } from "../types/payment";

const formatAmount = (amount: number | string, currency = "NGN") => {
  const numericAmount = Number(amount);
  if (!Number.isNaN(numericAmount)) {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(numericAmount);
  }
  return `${currency} ${amount}`;
};

const getBuyer = (transfer: BankTransferClaim): PaymentBuyer | null => {
  return transfer.buyer && typeof transfer.buyer === "object" ? transfer.buyer : null;
};

const getBuyerName = (transfer: BankTransferClaim) => getBuyer(transfer)?.name || transfer.buyerId || "Unknown buyer";
const getOrderReference = (transfer: BankTransferClaim) =>
  transfer.order?.orderNumber || transfer.order?.reference || transfer.order?._id || transfer.orderId || "—";
const getAddress = (transfer: BankTransferClaim) => {
  const address = transfer.address || transfer.deliveryAddress;
  if (!address) return "—";
  if (typeof address === "string") return address;
  return [address.street, address.city, address.state].filter(Boolean).join(", ") || "—";
};
const getStatus = (transfer: BankTransferClaim) => transfer.order?.status || transfer.paymentStatus || transfer.status || "Pending";
const statusClass = (status: string) => {
  const normalized = status.toLowerCase();
  if (["paid", "confirmed", "completed"].some((item) => normalized.includes(item))) return "bg-[#E7F5EA] text-[#2F7A3D]";
  if (["failed", "cancelled", "rejected"].some((item) => normalized.includes(item))) return "bg-[#FDECEC] text-[#C22525]";
  return "bg-[#FFF4D9] text-[#A86B00]";
};

const BankTransfers = () => {
  const { transfers, isLoading, error, refetch, confirmTransfer } = useBankTransfers();
  const [selected, setSelected] = useState<BankTransferClaim | null>(null);
  const [gatewayReference, setGatewayReference] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = async () => {
    if (!selected) return;
    setIsConfirming(true);
    setActionError(null);
    setSuccess(null);
    try {
      await confirmTransfer(selected.reference, gatewayReference.trim() ? { gatewayReference: gatewayReference.trim() } : {});
      setSelected(null);
      setGatewayReference("");
      setSuccess(`Transfer ${selected.reference} was confirmed successfully.`);
    } catch (err) {
      setActionError(extractErrorMessage(err, "Unable to confirm this bank transfer."));
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <Wrapper>
      <section className="w-full">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <div className="flex items-center gap-2">
              <Landmark size={20} className="text-[#2F7A3D]" />
              <h1 className="text-xl font-semibold text-[#2B2B2B]">Bank transfers</h1>
            </div>
            <p className="text-sm text-[#777] mt-1">Review buyer payment claims before marking orders as paid.</p>
          </div>
          <button type="button" onClick={() => void refetch()} disabled={isLoading} className="inline-flex items-center justify-center gap-2 rounded-md border border-[#2F7A3D]/30 px-3.5 py-2 text-sm font-medium text-[#2F7A3D] hover:bg-[#F2F7F3] disabled:opacity-60">
            <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        {success && <div className="mb-4 flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-700"><CheckCircle2 size={16} />{success}<button className="ml-auto" onClick={() => setSuccess(null)} aria-label="Dismiss success"><X size={15} /></button></div>}
        {actionError && <div className="mb-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"><AlertCircle size={16} />{actionError}</div>}
        {error && <div className="mb-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"><AlertCircle size={16} />{error}<button type="button" onClick={() => void refetch()} className="ml-auto font-semibold underline">Retry</button></div>}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-5">
          <div className="bg-white rounded-lg border border-[#EEEEEE] shadow-[0_2px_8px_rgba(0,0,0,0.06)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] px-5 py-4">
              <div><h2 className="text-base font-semibold text-[#2B2B2B]">Pending buyer claims</h2><p className="text-xs text-[#8A8A8A] mt-0.5">{transfers.length} awaiting review</p></div>
              <Clock3 size={18} className="text-[#FFA800]" />
            </div>
            {isLoading && transfers.length === 0 ? <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-[#777]"><Loader2 size={18} className="animate-spin text-[#2F7A3D]" />Loading transfer claims...</div> : transfers.length === 0 ? <div className="px-5 py-16 text-center text-sm text-[#777]">No pending bank-transfer claims.</div> : <div className="overflow-x-auto"><table className="w-full min-w-[980px] border-collapse"><thead><tr className="border-b border-[#F0F0F0]"><th className="px-5 py-3 text-left text-xs font-medium text-[#8A8A8A]">Buyer / order</th><th className="px-5 py-3 text-left text-xs font-medium text-[#8A8A8A]">Amount</th><th className="px-5 py-3 text-left text-xs font-medium text-[#8A8A8A]">Reference</th><th className="px-5 py-3 text-left text-xs font-medium text-[#8A8A8A]">Address</th><th className="px-5 py-3 text-left text-xs font-medium text-[#8A8A8A]">Status</th><th className="px-5 py-3 text-right text-xs font-medium text-[#8A8A8A]">Action</th></tr></thead><tbody>{transfers.map((transfer) => <tr key={transfer.reference} className="border-b border-[#F5F5F5] last:border-b-0"><td className="px-5 py-4"><p className="text-sm font-medium text-[#2B2B2B]">{getBuyerName(transfer)}</p><p className="text-xs text-[#8A8A8A] mt-1">Order {getOrderReference(transfer)}</p></td><td className="px-5 py-4 text-sm font-medium text-[#2B2B2B]">{formatAmount(transfer.amount, transfer.currency)}</td><td className="px-5 py-4 text-xs text-[#555] break-all max-w-[180px]">{transfer.reference}</td><td className="px-5 py-4 text-xs text-[#555] max-w-[200px]">{getAddress(transfer)}</td><td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(getStatus(transfer))}`}>{getStatus(transfer)}</span><p className="text-[11px] text-[#8A8A8A] mt-1">Order: {transfer.order?.paymentStatus || "Pending payment"}</p></td><td className="px-5 py-4 text-right"><button type="button" onClick={() => { setSelected(transfer); setActionError(null); setGatewayReference(transfer.gatewayReference || ""); }} className="rounded-md bg-[#2F7A3D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#256331]">Confirm</button></td></tr>)}</tbody></table></div>}
          </div>
          <Notifications />
        </div>
      </section>

      {selected && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4" onClick={() => !isConfirming && setSelected(null)}><div className="w-full max-w-[440px] rounded-lg bg-white px-6 py-6 shadow-[0_10px_30px_rgba(0,0,0,0.15)]" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><h2 className="text-base font-semibold text-[#2B2B2B]">Confirm bank transfer</h2><p className="mt-1 text-sm text-[#777]">This will update the buyer payment and related order status.</p></div><button type="button" onClick={() => setSelected(null)} disabled={isConfirming} aria-label="Close confirmation"><X size={18} className="text-[#777]" /></button></div><div className="mt-5 rounded-md bg-[#F4FAF5] px-3.5 py-3 text-sm"><p className="font-medium text-[#2B2B2B]">{getBuyerName(selected)}</p><p className="mt-1 text-[#666]">Order {getOrderReference(selected)} · {formatAmount(selected.amount, selected.currency)}</p><p className="mt-1 break-all text-xs text-[#8A8A8A]">{selected.reference}</p></div><label className="mt-5 block text-xs font-semibold uppercase tracking-wide text-[#555]">Gateway reference <span className="font-normal normal-case text-[#999]">(optional)</span><input value={gatewayReference} onChange={(event) => setGatewayReference(event.target.value)} placeholder="e.g. bank confirmation reference" disabled={isConfirming} className="mt-1.5 h-10 w-full rounded-md border border-[#D1D5DB] px-3 text-sm outline-none focus:border-[#2F7A3D] disabled:bg-gray-50" /></label>{actionError && <p className="mt-3 text-xs text-red-600">{actionError}</p>}<div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setSelected(null)} disabled={isConfirming} className="rounded-md bg-[#EAEAEA] px-4 py-2.5 text-sm font-medium text-[#555]">Cancel</button><button type="button" onClick={() => void handleConfirm()} disabled={isConfirming} className="inline-flex items-center gap-2 rounded-md bg-[#2F7A3D] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{isConfirming && <Loader2 size={15} className="animate-spin" />}Confirm transfer</button></div></div></div>}
    </Wrapper>
  );
};

export default BankTransfers;

import api from "./api";
import type {
  BankTransferClaim,
  BankTransferListResponse,
  ConfirmBankTransferDto,
  RejectBankTransferDto,
} from "../types/payment";

const getList = (value: unknown): BankTransferClaim[] => {
  if (Array.isArray(value)) return value as BankTransferClaim[];
  if (!value || typeof value !== "object") return [];

  const source = value as Record<string, unknown>;
  for (const key of ["transfers", "claims", "payments", "docs", "items"]) {
    if (Array.isArray(source[key])) return source[key] as BankTransferClaim[];
  }
  return [];
};

export const paymentService = {
  /** GET /payments/admin/transfers - pending buyer bank-transfer claims. */
  async getAdminTransfers(): Promise<BankTransferListResponse> {
    const response = await api.get("/payments/admin/transfers");
    const payload = response.data?.data ?? response.data;
    const transfers = getList(payload);
    return {
      transfers,
      total: typeof payload?.total === "number" ? payload.total : transfers.length,
    };
  },

  /** PATCH /payments/admin/transfers/:reference/confirm. */
  async confirmAdminTransfer(
    reference: string,
    dto: ConfirmBankTransferDto = {}
  ): Promise<unknown> {
    const response = await api.patch(
      `/payments/admin/transfers/${encodeURIComponent(reference)}/confirm`,
      dto
    );
    return response.data?.data ?? response.data;
  },

  /** PATCH /payments/admin/transfers/:reference/reject. */
  async rejectAdminTransfer(reference: string, dto: RejectBankTransferDto): Promise<unknown> {
    const response = await api.patch(
      `/payments/admin/transfers/${encodeURIComponent(reference)}/reject`,
      dto
    );
    return response.data?.data ?? response.data;
  },

  /** GET /payments/admin/transfers/:reference. */
  async getAdminTransfer(reference: string): Promise<BankTransferClaim> {
    const response = await api.get(`/payments/admin/transfers/${encodeURIComponent(reference)}`);
    return (response.data?.data ?? response.data) as BankTransferClaim;
  },
};

export default paymentService;

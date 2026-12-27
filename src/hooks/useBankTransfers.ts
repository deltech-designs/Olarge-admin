import { useCallback, useEffect, useState } from "react";
import paymentService from "../services/payment.service";
import type { ConfirmBankTransferDto, BankTransferClaim } from "../types/payment";
import { extractErrorMessage } from "./useAuthActions";

export const useBankTransfers = () => {
  const [transfers, setTransfers] = useState<BankTransferClaim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransfers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await paymentService.getAdminTransfers();
      setTransfers(result.transfers);
      return result.transfers;
    } catch (err) {
      const message = extractErrorMessage(err, "Failed to load pending bank transfers.");
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const refreshTimer = window.setTimeout(() => {
      void fetchTransfers();
    }, 0);
    return () => window.clearTimeout(refreshTimer);
  }, [fetchTransfers]);

  const confirmTransfer = useCallback(async (reference: string, dto: ConfirmBankTransferDto) => {
    await paymentService.confirmAdminTransfer(reference, dto);
    await fetchTransfers();
  }, [fetchTransfers]);

  return { transfers, isLoading, error, refetch: fetchTransfers, confirmTransfer };
};

export default useBankTransfers;

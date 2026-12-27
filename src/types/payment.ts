import type { DeliveryAddress, UserProfile } from "./user";

export interface BankTransferOrder {
  _id?: string;
  id?: string;
  reference?: string;
  orderNumber?: string;
  status?: string;
  paymentStatus?: string;
  deliveryStatus?: string;
  buyer?: UserProfile | PaymentBuyer | null;
  items?: PaymentOrderItem[];
}

export interface PaymentOrderItem {
  name?: string;
  title?: string;
  quantity?: number;
  price?: number | string;
  product?: { name?: string; title?: string } | null;
}

export interface PaymentBuyer {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
}

export interface BankTransferClaim {
  _id?: string;
  reference: string;
  amount: number | string;
  currency?: string;
  status?: string;
  paymentStatus?: string;
  gatewayReference?: string;
  buyer?: PaymentBuyer | UserProfile | null;
  buyerId?: string;
  order?: BankTransferOrder | null;
  orderId?: string;
  address?: DeliveryAddress | string | null;
  deliveryAddress?: DeliveryAddress | string | null;
  createdAt?: string;
  updatedAt?: string;
  proofOfPaymentUrl?: string;
  proofUrl?: string;
  proofOfPayment?: string;
  adminNote?: string;
  reviewNote?: string;
  rejectionReason?: string;
  items?: PaymentOrderItem[];
}

export interface ConfirmBankTransferDto {
  gatewayReference?: string;
  adminNote?: string;
}

export interface RejectBankTransferDto {
  reason: string;
  adminNote?: string;
}

export interface BankTransferListResponse {
  transfers: BankTransferClaim[];
  total?: number;
}

import { load } from "@cashfreepayments/cashfree-js";

export type CashfreeMode = "sandbox" | "production";

export interface CashfreeCheckoutResult {
  error?: { message?: string; code?: string };
  redirect?: boolean;
  paymentDetails?: { paymentMessage?: string };
  order?: Record<string, unknown>;
}

export interface CashfreeInstance {
  checkout(opts: {
    paymentSessionId: string;
    redirectTarget?: "_self" | "_blank" | "_top" | "_modal";
    returnUrl?: string;
  }): Promise<CashfreeCheckoutResult>;
}

let instance: CashfreeInstance | null = null;
let loading: Promise<CashfreeInstance> | null = null;

export async function getCashfree(mode: CashfreeMode): Promise<CashfreeInstance> {
  if (instance) return instance;
  if (!loading) {
    loading = (load({ mode }) as Promise<unknown>).then((cf) => {
      instance = cf as CashfreeInstance;
      return instance;
    });
  }
  return loading;
}

export interface CreateOrderResponse {
  orderId: string;
  paymentSessionId: string;
  amount: number;
  mode: CashfreeMode;
}

export interface VerifyResponse {
  status: "PAID" | "ALREADY_CREDITED" | "PENDING" | "EXPIRED" | "ACTIVE" | string;
  balance: number;
  totalRecharged: number;
  transaction?: {
    id: string;
    amount: number;
    description: string;
    createdAt: string;
    orderId?: string;
  };
}

const apiBase = `${import.meta.env.BASE_URL}api/payments/cashfree`;

export async function createCashfreeOrder(amount: number): Promise<CreateOrderResponse> {
  const r = await fetch(`${apiBase}/create-order`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    throw new Error(data?.error ?? "Could not start payment.");
  }
  return data as CreateOrderResponse;
}

export async function verifyCashfreeOrder(orderId: string): Promise<VerifyResponse> {
  const r = await fetch(`${apiBase}/verify`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    throw new Error(data?.error ?? "Could not verify payment.");
  }
  return data as VerifyResponse;
}

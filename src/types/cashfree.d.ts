declare module "@cashfreepayments/cashfree-js" {
  export interface CashfreeLoadOptions {
    mode: "sandbox" | "production";
  }

  export interface CashfreeCheckoutOptions {
    paymentSessionId: string;
    redirectTarget?: "_self" | "_blank" | "_top" | "_modal";
    returnUrl?: string;
  }

  export interface CashfreeCheckoutResult {
    error?: { message?: string; code?: string };
    redirect?: boolean;
    paymentDetails?: { paymentMessage?: string };
    order?: Record<string, unknown>;
  }

  export interface Cashfree {
    checkout(opts: CashfreeCheckoutOptions): Promise<CashfreeCheckoutResult>;
  }

  export function load(opts: CashfreeLoadOptions): Promise<Cashfree>;
}

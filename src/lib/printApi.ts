const BASE = import.meta.env.BASE_URL;

export interface PriceResponse {
  pricePaise: number;
  priceRupees: number;
}

export interface ChargeResponse {
  jobId: string;
  token: string;
  pricePaise: number;
  balance: number;
}

export interface RenderResponse {
  jobId: string;
  pngBase64: string;
  bytes: number;
}

async function jsonOrError(r: Response): Promise<any> {
  let body: any = null;
  try {
    body = await r.json();
  } catch {
    /* noop */
  }
  if (!r.ok) {
    const err = new Error(body?.error ?? `HTTP ${r.status}`) as Error & {
      status: number;
      body: any;
    };
    err.status = r.status;
    err.body = body;
    throw err;
  }
  return body;
}

export async function fetchPrintPrice(): Promise<PriceResponse> {
  const r = await fetch(`${BASE}api/print/price`, { credentials: "include" });
  return jsonOrError(r);
}

export async function chargePrint(): Promise<ChargeResponse> {
  const r = await fetch(`${BASE}api/print/charge`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  return jsonOrError(r);
}

export interface PrintRenderInput {
  fullName: string;
  hindiName?: string;
  fatherName: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  hindiAddress?: string;
  idNumber: string;
  photoDataUrl: string | null;
}

export async function renderPrint(
  jobId: string,
  token: string,
  data: PrintRenderInput,
): Promise<RenderResponse> {
  const r = await fetch(`${BASE}api/print/render`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId, token, data }),
  });
  return jsonOrError(r);
}

export function base64ToPngUrl(b64: string): string {
  return `data:image/png;base64,${b64}`;
}

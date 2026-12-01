const BASE = import.meta.env.BASE_URL;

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
    };
    err.status = r.status;
    throw err;
  }
  return body;
}

export async function adminLogin(
  username: string,
  password: string,
): Promise<{ ok: boolean; username: string }> {
  const r = await fetch(`${BASE}api/admin/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return jsonOrError(r);
}

export async function adminLogout(): Promise<void> {
  await fetch(`${BASE}api/admin/logout`, {
    method: "POST",
    credentials: "include",
  });
}

export async function adminMe(): Promise<{
  admin: { username: string } | null;
}> {
  const r = await fetch(`${BASE}api/admin/me`, { credentials: "include" });
  if (r.status === 401) return { admin: null };
  return jsonOrError(r);
}

export async function adminGetSettings(): Promise<{
  pricePaise: number;
  priceRupees: number;
}> {
  const r = await fetch(`${BASE}api/admin/settings`, {
    credentials: "include",
  });
  return jsonOrError(r);
}

export async function adminSetPrice(priceRupees: number): Promise<{
  pricePaise: number;
  priceRupees: number;
}> {
  const r = await fetch(`${BASE}api/admin/settings`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ priceRupees }),
  });
  return jsonOrError(r);
}

export interface AdminStatsResp {
  totals: {
    prints: number;
    revenuePaise: number;
    refunds: number;
    refundPaise: number;
    prints24h: number;
    prints30d: number;
    recharges: number;
    rechargePaise: number;
    recharges24h: number;
  };
  recentPrints: Array<{
    id: string;
    userId: string;
    amountPaise: number;
    status: string;
    holderName: string | null;
    aadhaarMasked: string | null;
    createdAt: string;
    renderedAt: string | null;
    refundedAt: string | null;
  }>;
  recentRecharges: Array<{
    orderId: string;
    userId: string;
    amountPaise: number;
    status: string;
    credited: boolean;
    createdAt: string;
    creditedAt: string | null;
  }>;
}

export async function adminGetStats(): Promise<AdminStatsResp> {
  const r = await fetch(`${BASE}api/admin/stats`, { credentials: "include" });
  return jsonOrError(r);
}

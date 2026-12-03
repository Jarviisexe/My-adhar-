import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  LogOut,
  Save,
  Loader2,
  TrendingUp,
  Wallet,
  Printer,
  RefreshCcw,
  AlertCircle,
  FileText,
} from "lucide-react";
import {
  adminGetSettings,
  adminGetStats,
  adminLogout,
  adminMe,
  adminSetPrice,
} from "@/lib/adminApi";

const formatINR = (rupees: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);

const fmtDateTime = (iso: string | null): string => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

export default function AdminDashboardPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [priceRupees, setPriceRupees] = useState<string>("");
  const [savingPrice, setSavingPrice] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [priceSaved, setPriceSaved] = useState(false);

  useEffect(() => {
    adminMe().then((r) => {
      if (!r.admin) setLocation("/admin/login");
    });
  }, [setLocation]);

  const { data: settings } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: adminGetSettings,
    refetchOnWindowFocus: false,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: adminGetStats,
    refetchOnWindowFocus: false,
    refetchInterval: 30_000,
  });

  useEffect(() => {
    if (settings?.priceRupees != null) {
      setPriceRupees(String(settings.priceRupees));
    }
  }, [settings?.priceRupees]);

  async function handleSavePrice(): Promise<void> {
    const n = Number(priceRupees);
    if (!Number.isFinite(n) || n < 1 || n > 10000) {
      setPriceError("Price must be between ₹1 and ₹10,000.");
      return;
    }
    setSavingPrice(true);
    setPriceError(null);
    setPriceSaved(false);
    try {
      await adminSetPrice(Math.round(n));
      qc.invalidateQueries({ queryKey: ["admin", "settings"] });
      qc.invalidateQueries({ queryKey: ["print", "price"] });
      setPriceSaved(true);
      setTimeout(() => setPriceSaved(false), 2000);
    } catch (err: any) {
      setPriceError(err?.message ?? "Save failed.");
    } finally {
      setSavingPrice(false);
    }
  }

  async function handleLogout(): Promise<void> {
    await adminLogout();
    setLocation("/admin/login");
  }

  const t = stats?.totals;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-slate-950 text-white">
        <div className="max-w-5xl mx-auto px-4 py-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-orange-400 font-bold">
              Admin
            </div>
            <h1 className="text-xl font-bold">AadhaarPrint Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setLocation("/admin/print")}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold"
              data-testid="button-admin-print"
            >
              <FileText className="w-4 h-4 mr-1" /> Print Aadhaar
            </Button>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              data-testid="button-admin-logout"
            >
              <LogOut className="w-4 h-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        {/* Price */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900">Print Price</h2>
              <p className="text-xs text-slate-500">
                Charged per Aadhaar print. Active immediately for all users.
              </p>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Current
              </div>
              <div className="text-2xl font-bold text-slate-900 tabular-nums" data-testid="text-current-price">
                {settings ? formatINR(settings.priceRupees) : "…"}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[180px]">
              <Label htmlFor="admin-price" className="text-xs font-semibold">
                New price (₹)
              </Label>
              <Input
                id="admin-price"
                type="number"
                min={1}
                max={10000}
                step={1}
                value={priceRupees}
                onChange={(e) => setPriceRupees(e.target.value)}
                className="mt-1"
                data-testid="input-admin-price"
              />
            </div>
            <Button
              onClick={handleSavePrice}
              disabled={savingPrice}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold"
              data-testid="button-save-price"
            >
              {savingPrice ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-1" /> Save price
                </>
              )}
            </Button>
          </div>
          {priceError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2 mt-3">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-red-700 font-medium">{priceError}</div>
            </div>
          )}
          {priceSaved && (
            <div className="text-xs text-emerald-700 font-medium mt-3" data-testid="text-price-saved">
              Saved.
            </div>
          )}
        </div>

        {/* Totals */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            icon={<Printer className="w-4 h-4" />}
            color="orange"
            label="Total Prints"
            value={statsLoading ? "…" : String(t?.prints ?? 0)}
            testId="stat-prints"
          />
          <StatCard
            icon={<TrendingUp className="w-4 h-4" />}
            color="emerald"
            label="Revenue"
            value={
              statsLoading
                ? "…"
                : formatINR((t?.revenuePaise ?? 0) / 100)
            }
            testId="stat-revenue"
          />
          <StatCard
            icon={<Wallet className="w-4 h-4" />}
            color="blue"
            label="Recharges"
            value={
              statsLoading
                ? "…"
                : formatINR((t?.rechargePaise ?? 0) / 100)
            }
            testId="stat-recharges"
          />
          <StatCard
            icon={<RefreshCcw className="w-4 h-4" />}
            color="rose"
            label="Refunds"
            value={statsLoading ? "…" : String(t?.refunds ?? 0)}
            testId="stat-refunds"
          />
        </div>

        {/* Recent Prints */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Recent Prints</h3>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Last 20
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="table-recent-prints">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-2">When</th>
                  <th className="text-left px-4 py-2">Holder</th>
                  <th className="text-left px-4 py-2">Aadhaar</th>
                  <th className="text-right px-4 py-2">Amount</th>
                  <th className="text-left px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats?.recentPrints ?? []).map((p) => (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="px-4 py-2 text-slate-700">
                      {fmtDateTime(p.createdAt)}
                    </td>
                    <td className="px-4 py-2 text-slate-800 font-medium">
                      {p.holderName ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-slate-500 tabular-nums">
                      {p.aadhaarMasked ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums font-semibold text-slate-900">
                      {formatINR(p.amountPaise / 100)}
                    </td>
                    <td className="px-4 py-2">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
                {!statsLoading && (stats?.recentPrints?.length ?? 0) === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-slate-400 text-sm"
                    >
                      No prints yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Recharges */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Recent Recharges</h3>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Last 30 days
            </span>
          </div>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm"
              data-testid="table-recent-recharges"
            >
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-2">When</th>
                  <th className="text-left px-4 py-2">Order</th>
                  <th className="text-right px-4 py-2">Amount</th>
                  <th className="text-left px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats?.recentRecharges ?? []).map((r) => (
                  <tr key={r.orderId} className="border-t border-slate-100">
                    <td className="px-4 py-2 text-slate-700">
                      {fmtDateTime(r.createdAt)}
                    </td>
                    <td className="px-4 py-2 text-slate-500 font-mono text-xs">
                      {r.orderId.slice(0, 18)}…
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums font-semibold text-slate-900">
                      {formatINR(r.amountPaise / 100)}
                    </td>
                    <td className="px-4 py-2">
                      <StatusBadge status={r.credited ? "PAID" : r.status} />
                    </td>
                  </tr>
                ))}
                {!statsLoading && (stats?.recentRecharges?.length ?? 0) === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-slate-400 text-sm"
                    >
                      No recharges yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  color,
  label,
  value,
  testId,
}: {
  icon: React.ReactNode;
  color: "orange" | "emerald" | "blue" | "rose";
  label: string;
  value: string;
  testId: string;
}) {
  const colorMap: Record<string, string> = {
    orange: "from-orange-500 to-orange-600",
    emerald: "from-emerald-500 to-teal-600",
    blue: "from-blue-500 to-indigo-600",
    rose: "from-rose-500 to-pink-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
      <div
        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center text-white shadow-md mb-2`}
      >
        {icon}
      </div>
      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
        {label}
      </div>
      <div
        className="text-lg font-bold text-slate-900 tabular-nums"
        data-testid={testId}
      >
        {value}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  let cls = "bg-slate-100 text-slate-600";
  if (s === "RENDERED" || s === "PAID")
    cls = "bg-emerald-100 text-emerald-700";
  else if (s === "REFUNDED") cls = "bg-rose-100 text-rose-700";
  else if (s === "PAID" || s === "RENDERING")
    cls = "bg-amber-100 text-amber-700";
  return (
    <span
      className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${cls}`}
    >
      {s}
    </span>
  );
}

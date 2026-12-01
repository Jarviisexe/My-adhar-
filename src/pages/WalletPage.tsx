import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Wallet,
  Plus,
  Sparkles,
  TrendingUp,
  Shield,
  Clock,
  Zap,
  CreditCard,
  Smartphone,
  Building2,
  Inbox,
  Lock,
  Check,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  getCashfree,
  createCashfreeOrder,
  verifyCashfreeOrder,
  type CashfreeMode,
} from "@/lib/cashfree";

interface WalletData {
  balance: number;
  totalRecharged: number;
  documentsCount: number;
  currency: string;
}

interface Transaction {
  id: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  createdAt: string;
}

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const PRESETS = [
  { amount: 10, label: "₹10", popular: false },
  { amount: 50, label: "₹50", popular: false },
  { amount: 100, label: "₹100", popular: true },
  { amount: 250, label: "₹250", popular: false },
  { amount: 500, label: "₹500", popular: false },
  { amount: 1000, label: "₹1000", popular: false },
];

const CASHFREE_MODE: CashfreeMode =
  (import.meta.env.VITE_CASHFREE_MODE as CashfreeMode | undefined) ?? "sandbox";

export default function WalletPage() {
  const [, setLocation] = useLocation();
  const [selectedAmount, setSelectedAmount] = useState<number>(100);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: wallet, isLoading } = useQuery<WalletData>({
    queryKey: ["wallet", "balance"],
    queryFn: async () => {
      const r = await fetch(`${import.meta.env.BASE_URL}api/wallet/balance`, {
        credentials: "include",
      });
      if (!r.ok) throw new Error("Failed to load wallet");
      return r.json();
    },
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });

  const { data: txnData } = useQuery<{ transactions: Transaction[] }>({
    queryKey: ["wallet", "transactions"],
    queryFn: async () => {
      const r = await fetch(`${import.meta.env.BASE_URL}api/wallet/transactions`, {
        credentials: "include",
      });
      if (!r.ok) throw new Error("Failed to load transactions");
      return r.json();
    },
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });

  const transactions = txnData?.transactions ?? [];
  const balance = wallet?.balance ?? 0;
  const totalRecharged = wallet?.totalRecharged ?? 0;

  const finalAmount = customAmount ? Number(customAmount) || 0 : selectedAmount;

  const handleRecharge = async () => {
    if (!Number.isInteger(finalAmount)) {
      toast({
        title: "Please enter a whole rupee amount",
        variant: "destructive",
      });
      return;
    }
    if (finalAmount < 10) {
      toast({
        title: "Minimum amount is ₹10",
        variant: "destructive",
      });
      return;
    }
    if (finalAmount > 50000) {
      toast({
        title: "Maximum amount is ₹50,000",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      const order = await createCashfreeOrder(finalAmount);
      const cashfree = await getCashfree(CASHFREE_MODE);
      const result = await cashfree.checkout({
        paymentSessionId: order.paymentSessionId,
        redirectTarget: "_modal",
      });

      if (result?.error) {
        toast({
          title: "Payment cancelled",
          description: result.error.message ?? "You closed the payment window.",
        });
        return;
      }

      const verifyResult = await verifyCashfreeOrder(order.orderId);

      if (verifyResult.status === "PAID" || verifyResult.status === "ALREADY_CREDITED") {
        toast({
          title: "Recharge successful",
          description: `${formatINR(finalAmount)} added to your wallet.`,
        });
        await queryClient.invalidateQueries({ queryKey: ["wallet"] });
        setCustomAmount("");
      } else {
        toast({
          title: "Payment pending",
          description:
            "We couldn't confirm the payment yet. If money was deducted, your wallet will update shortly.",
        });
        await queryClient.invalidateQueries({ queryKey: ["wallet"] });
      }
    } catch (err: any) {
      toast({
        title: "Payment failed",
        description: err?.message ?? "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 pb-20">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl" />
        <div className="absolute top-40 -left-20 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-md mx-auto px-4 pt-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setLocation("/profile")}
            className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-xl transition-all backdrop-blur-md border border-white/15"
            aria-label="Back"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-white font-bold text-base">My Wallet</h1>
          <div className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-xl backdrop-blur-md border border-white/15">
            <Lock className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        {/* Balance Hero */}
        <div className="relative mb-5">
          <div className="absolute -inset-1 bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 rounded-3xl blur opacity-50" />
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 border border-white/10 overflow-hidden">
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-orange-500/40 rounded-full blur-3xl" />
            <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl" />

            <div className="relative">
              <div className="flex items-center gap-2 text-white/60 text-xs font-semibold uppercase tracking-wider mb-2">
                <Wallet className="w-3.5 h-3.5" />
                Available Balance
              </div>
              <div
                className="text-5xl font-bold text-white tabular-nums tracking-tight mb-4"
                data-testid="text-balance-large"
              >
                {isLoading ? (
                  <span className="inline-block h-12 w-48 bg-white/10 rounded-xl animate-pulse" />
                ) : (
                  formatINR(balance)
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 rounded-2xl px-4 py-3 border border-white/10">
                  <div className="flex items-center gap-1.5 text-white/50 text-[10px] uppercase tracking-wider font-semibold mb-1">
                    <TrendingUp className="w-3 h-3" />
                    Total Recharged
                  </div>
                  <div className="text-white font-bold text-lg tabular-nums">
                    {formatINR(totalRecharged)}
                  </div>
                </div>
                <div className="bg-white/5 rounded-2xl px-4 py-3 border border-white/10">
                  <div className="flex items-center gap-1.5 text-white/50 text-[10px] uppercase tracking-wider font-semibold mb-1">
                    <Shield className="w-3 h-3" />
                    Status
                  </div>
                  <div className="text-emerald-400 font-bold text-lg">Active</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recharge */}
        <div className="bg-white rounded-3xl shadow-2xl p-5 mb-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <Sparkles className="w-4 h-4 text-orange-500" />
                <h2 className="font-bold text-slate-900">Recharge Wallet</h2>
              </div>
              <p className="text-xs text-slate-500">Choose an amount or enter a custom value</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full uppercase tracking-wider">
              <Lock className="w-2.5 h-2.5" />
              Secure
            </span>
          </div>

          {/* Amount preset grid */}
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            {PRESETS.map((preset) => {
              const active = !customAmount && selectedAmount === preset.amount;
              return (
                <button
                  key={preset.amount}
                  onClick={() => {
                    setSelectedAmount(preset.amount);
                    setCustomAmount("");
                  }}
                  className={
                    "relative py-3 rounded-xl border-2 font-bold text-sm transition-all " +
                    (active
                      ? "border-orange-500 bg-orange-50 text-orange-700 shadow-md shadow-orange-100"
                      : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:bg-orange-50/50")
                  }
                  data-testid={`preset-${preset.amount}`}
                >
                  {preset.label}
                  {preset.popular && (
                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-bold bg-orange-500 text-white px-1.5 py-0.5 rounded-full">
                      POPULAR
                    </span>
                  )}
                  {active && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom amount */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Or enter custom amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                ₹
              </span>
              <input
                type="number"
                min={10}
                max={50000}
                inputMode="numeric"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value.replace(/[^\d]/g, ""))}
                placeholder="Enter amount (min ₹10)"
                className="w-full pl-9 pr-4 py-3 border-2 border-slate-200 bg-white rounded-xl text-slate-800 font-semibold focus:outline-none focus:border-orange-500 transition"
                data-testid="input-custom-amount"
              />
            </div>
          </div>

          {/* Pay methods preview */}
          <div className="mb-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Available payment methods
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="flex flex-col items-center gap-1 py-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <Smartphone className="w-5 h-5 text-purple-500" />
                <span className="text-[10px] font-semibold text-slate-600">UPI</span>
              </div>
              <div className="flex flex-col items-center gap-1 py-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <CreditCard className="w-5 h-5 text-blue-500" />
                <span className="text-[10px] font-semibold text-slate-600">Card</span>
              </div>
              <div className="flex flex-col items-center gap-1 py-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <Building2 className="w-5 h-5 text-emerald-500" />
                <span className="text-[10px] font-semibold text-slate-600">NetBanking</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleRecharge}
            disabled={submitting || finalAmount < 10}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-xl py-3.5 shadow-lg shadow-orange-200 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            data-testid="button-pay"
          >
            <Zap className="w-4 h-4" />
            {submitting ? "Processing…" : `Pay ${formatINR(finalAmount)}`}
          </button>

          <p className="text-[10px] text-center text-slate-400 mt-2">
            <Lock className="inline w-3 h-3 mr-0.5 -mt-0.5" />
            All payments are processed securely
          </p>
        </div>

        {/* Transaction history */}
        <div className="bg-white rounded-3xl shadow-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900">Recent Activity</h2>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>

          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                <Inbox className="w-8 h-8 text-slate-400" />
              </div>
              <div className="font-semibold text-slate-700 mb-1">No transactions yet</div>
              <div className="text-xs text-slate-500 max-w-[240px]">
                Once you start using AadhaarPrint, your activity will appear here.
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {transactions.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div
                    className={
                      "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 " +
                      (t.type === "credit" ? "bg-emerald-100" : "bg-red-100")
                    }
                  >
                    {t.type === "credit" ? (
                      <Plus className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <ArrowLeft className="w-4 h-4 text-red-600 rotate-180" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-slate-800 truncate">
                      {t.description}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(t.createdAt).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div
                    className={
                      "font-bold text-sm tabular-nums " +
                      (t.type === "credit" ? "text-emerald-600" : "text-red-600")
                    }
                  >
                    {t.type === "credit" ? "+" : "-"}
                    {formatINR(t.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

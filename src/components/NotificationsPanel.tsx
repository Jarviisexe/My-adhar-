import { useQuery } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Bell, ArrowDownLeft, ArrowUpRight, RefreshCcw } from "lucide-react";

interface Txn {
  id: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  createdAt: string;
  orderId?: string;
  jobId?: string;
  category?: "recharge" | "print" | "refund";
}

const formatINR = (n: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const fmtDateTime = (iso: string): string => {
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

export default function NotificationsPanel({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { data, isLoading } = useQuery<{ transactions: Txn[] }>({
    queryKey: ["wallet", "transactions"],
    queryFn: async () => {
      const r = await fetch(
        `${import.meta.env.BASE_URL}api/wallet/transactions`,
        { credentials: "include" },
      );
      if (!r.ok) throw new Error("Failed to load activity");
      return r.json();
    },
    enabled: open,
    refetchOnWindowFocus: false,
    staleTime: 10_000,
  });

  const txns = data?.transactions ?? [];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 flex flex-col"
      >
        <SheetHeader className="px-5 py-4 border-b border-slate-100">
          <SheetTitle className="flex items-center gap-2 text-base">
            <Bell className="w-4 h-4 text-orange-500" />
            Notifications
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto" data-testid="panel-notifications">
          {isLoading && (
            <div className="p-6 text-center text-sm text-slate-400">
              Loading…
            </div>
          )}
          {!isLoading && txns.length === 0 && (
            <div className="p-10 text-center">
              <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                <Bell className="w-6 h-6 text-slate-400" />
              </div>
              <div className="text-sm font-semibold text-slate-700">
                No activity yet
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Your recharges, prints and refunds will appear here.
              </div>
            </div>
          )}
          <ul className="divide-y divide-slate-100">
            {txns.map((t) => {
              const isCredit = t.type === "credit";
              const isRefund = t.category === "refund";
              const isPrint = t.category === "print";
              const Icon = isRefund
                ? RefreshCcw
                : isCredit
                  ? ArrowDownLeft
                  : ArrowUpRight;
              const color = isRefund
                ? "text-amber-600 bg-amber-100"
                : isCredit
                  ? "text-emerald-600 bg-emerald-100"
                  : "text-rose-600 bg-rose-100";
              const sign = isCredit ? "+" : "−";
              const signColor = isCredit ? "text-emerald-600" : "text-rose-600";
              return (
                <li
                  key={t.id}
                  className="px-5 py-3 flex items-start gap-3"
                  data-testid="notification-item"
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 truncate">
                      {t.description ||
                        (isPrint
                          ? "Aadhaar print"
                          : isCredit
                            ? "Wallet recharge"
                            : "Wallet debit")}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {fmtDateTime(t.createdAt)}
                    </div>
                  </div>
                  <div
                    className={`text-sm font-bold tabular-nums ${signColor}`}
                  >
                    {sign}
                    {formatINR(t.amount)}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}

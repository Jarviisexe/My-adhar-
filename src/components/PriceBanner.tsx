import { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { Tag, X } from "lucide-react";
import { fetchPrintPrice } from "@/lib/printApi";

export default function PriceBanner() {
  const { user, isLoaded } = useUser();
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);

  const { data: price } = useQuery({
    queryKey: ["print", "price"],
    queryFn: fetchPrintPrice,
    refetchOnWindowFocus: false,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!isLoaded || !user) return;
    const v = (user.publicMetadata as any)?.dismissedPriceBanner;
    setDismissedAt(typeof v === "number" ? v : null);
  }, [isLoaded, user]);

  if (!isLoaded || !price) return null;
  if (dismissedAt === price.pricePaise) return null;

  async function handleDismiss(): Promise<void> {
    if (!user || !price) return;
    const newVal = price.pricePaise;
    setDismissedAt(newVal);
    try {
      await fetch(`${import.meta.env.BASE_URL}api/auth/dismiss-banner`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pricePaise: newVal }),
      });
      await user.reload();
    } catch {
      /* noop — UI already hidden via local state */
    }
  }

  return (
    <div
      className="relative bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl px-4 py-3 mb-4 flex items-center gap-3 shadow-sm"
      data-testid="price-banner"
    >
      <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
        <Tag className="w-4 h-4 text-orange-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs uppercase tracking-wider text-orange-700 font-bold">
          Aadhaar Print
        </div>
        <div className="text-sm font-semibold text-slate-800">
          ₹{price.priceRupees} per card
        </div>
      </div>
      <button
        onClick={handleDismiss}
        aria-label="Dismiss"
        className="w-7 h-7 rounded-full hover:bg-orange-100 flex items-center justify-center text-orange-700 flex-shrink-0"
        data-testid="button-dismiss-banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

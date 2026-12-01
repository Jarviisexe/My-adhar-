import { useState } from "react";
import { useLocation } from "wouter";
import { useUser, useClerk } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CreditCard,
  FileText,
  LogOut,
  User as UserIcon,
  ChevronRight,
  Shield,
  Fingerprint,
  Wallet,
  TrendingUp,
  Sparkles,
  Plus,
  Award,
  Clock,
  Headphones,
  Settings,
  Eye,
  EyeOff,
  Bell,
  Star,
  ShieldCheck,
} from "lucide-react";
import PriceBanner from "@/components/PriceBanner";
import NotificationsPanel from "@/components/NotificationsPanel";

interface WalletData {
  balance: number;
  totalRecharged: number;
  documentsCount: number;
  currency: string;
}

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export default function ProfilePage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: wallet, isLoading: walletLoading } = useQuery<WalletData>({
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

  const handleSignOut = async () => {
    await signOut();
    setLocation("/");
  };

  const avatarUrl = user?.imageUrl;
  const displayName =
    user?.fullName ||
    user?.username ||
    user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    "User";
  const username = user?.username || "";
  const email = user?.emailAddresses?.[0]?.emailAddress || "";
  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
      })
    : "";
  const initials = displayName
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const balance = wallet?.balance ?? 0;
  const totalRecharged = wallet?.totalRecharged ?? 0;
  const documentsCount = wallet?.documentsCount ?? 0;

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-orange-600 via-orange-500 to-orange-700/20 pointer-events-none" />
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-orange-400/20 rounded-full blur-3xl" />
        <div className="absolute top-40 -left-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-md mx-auto px-4 pt-8 pb-12">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Fingerprint className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-base leading-tight">AadhaarPrint</div>
              <div className="text-white/60 text-[10px] uppercase tracking-wider">Premium Portal</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="w-10 h-10 flex items-center justify-center bg-white/15 hover:bg-white/25 rounded-xl transition-all backdrop-blur-md border border-white/20"
              aria-label="Notifications"
              data-testid="button-notifications"
              onClick={() => setNotifOpen(true)}
            >
              <Bell className="w-4 h-4 text-white" />
            </button>

            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger asChild>
                <button
                  className="w-10 h-10 flex flex-col items-center justify-center gap-1.5 bg-white/15 hover:bg-white/25 rounded-xl transition-all backdrop-blur-md border border-white/20"
                  aria-label="Menu"
                  data-testid="button-menu"
                >
                  <span className="w-4 h-0.5 bg-white rounded-full" />
                  <span className="w-4 h-0.5 bg-white rounded-full" />
                  <span className="w-4 h-0.5 bg-white rounded-full" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-60 mt-2 shadow-2xl rounded-2xl border border-gray-100 bg-white p-2"
              >
                <DropdownMenuItem
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl"
                  onClick={() => {
                    setMenuOpen(false);
                    setLocation("/form");
                  }}
                  data-testid="menu-item-aadhaar-print"
                >
                  <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                    <FileText className="w-4 h-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-800">Get Aadhaar Print</div>
                    <div className="text-[11px] text-gray-500">Generate a new card</div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuItem
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl"
                  onClick={() => {
                    setMenuOpen(false);
                    setLocation("/wallet");
                  }}
                  data-testid="menu-item-wallet"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Wallet className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-800">My Wallet</div>
                    <div className="text-[11px] text-gray-500">
                      {hideBalance ? "••••" : formatINR(balance)} available
                    </div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuItem
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl"
                  onClick={() => {
                    setMenuOpen(false);
                    setLocation("/wallet");
                  }}
                  data-testid="menu-item-recharge"
                >
                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                    <Plus className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-800">Recharge</div>
                    <div className="text-[11px] text-gray-500">Add credits</div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-2" />

                <DropdownMenuItem
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl"
                  disabled
                  data-testid="menu-item-settings"
                >
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                    <Settings className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-500">Settings</div>
                    <div className="text-[11px] text-gray-400">Coming soon</div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuItem
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl"
                  disabled
                  data-testid="menu-item-support"
                >
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                    <Headphones className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-500">Help & Support</div>
                    <div className="text-[11px] text-gray-400">Coming soon</div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-2" />

                <DropdownMenuItem
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl"
                  onClick={() => {
                    setMenuOpen(false);
                    setLocation("/admin/login");
                  }}
                  data-testid="menu-item-admin"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4 text-orange-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-800">Admin Login</div>
                    <div className="text-[11px] text-gray-500">Staff access</div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-2" />

                <DropdownMenuItem
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl text-red-600 focus:text-red-600 focus:bg-red-50"
                  onClick={() => {
                    setMenuOpen(false);
                    handleSignOut();
                  }}
                  data-testid="menu-item-logout"
                >
                  <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                    <LogOut className="w-4 h-4 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">Sign Out</div>
                    <div className="text-[11px] text-red-400">End your session</div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* User identity */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative mb-3">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-300 via-orange-300 to-pink-300 blur-md opacity-60" />
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="relative w-24 h-24 rounded-full object-cover border-4 border-white shadow-2xl"
              />
            ) : (
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 border-4 border-white shadow-2xl flex items-center justify-center">
                <span className="text-white text-3xl font-bold tracking-tight">
                  {initials || <UserIcon className="w-10 h-10" />}
                </span>
              </div>
            )}
            <div className="absolute -bottom-1 right-1 w-6 h-6 bg-emerald-400 rounded-full border-[3px] border-white flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-white mb-0.5" data-testid="text-display-name">
            {displayName}
          </h1>
          {username && (
            <p className="text-white/70 text-xs font-medium" data-testid="text-username">
              @{username}
            </p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md text-white px-2.5 py-1 rounded-full border border-white/30">
              <Award className="w-3 h-3" />
              Verified Member
            </span>
            {joinDate && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-white/10 backdrop-blur-md text-white/90 px-2.5 py-1 rounded-full border border-white/20">
                <Clock className="w-3 h-3" />
                Since {joinDate}
              </span>
            )}
          </div>
        </div>

        {/* Price Banner */}
        <PriceBanner />

        {/* Wallet Hero Card */}
        <div className="relative mb-5" data-testid="card-wallet">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 rounded-3xl blur opacity-40" />
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-5 border border-white/10 overflow-hidden">
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-orange-500/30 rounded-full blur-3xl" />
            <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl" />

            <div className="relative flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 text-white/60 text-xs font-semibold uppercase tracking-wider mb-1">
                  <Wallet className="w-3.5 h-3.5" />
                  Wallet Balance
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className="text-3xl font-bold text-white tabular-nums tracking-tight"
                    data-testid="text-balance"
                  >
                    {walletLoading ? (
                      <span className="inline-block h-8 w-32 bg-white/10 rounded-lg animate-pulse" />
                    ) : hideBalance ? (
                      "₹ ••••"
                    ) : (
                      formatINR(balance)
                    )}
                  </div>
                  <button
                    onClick={() => setHideBalance((v) => !v)}
                    className="text-white/50 hover:text-white/80 transition"
                    aria-label={hideBalance ? "Show balance" : "Hide balance"}
                    data-testid="button-toggle-balance"
                  >
                    {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-900/40">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>

            <div className="relative grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={() => setLocation("/wallet")}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-sm py-2.5 rounded-xl shadow-lg shadow-orange-900/30 transition"
                data-testid="button-recharge"
              >
                <Plus className="w-4 h-4" />
                Recharge
              </button>
              <button
                onClick={() => setLocation("/wallet")}
                className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white font-semibold text-sm py-2.5 rounded-xl border border-white/15 backdrop-blur-md transition"
                data-testid="button-history"
              >
                <Clock className="w-4 h-4" />
                History
              </button>
            </div>

            <div className="relative grid grid-cols-2 gap-2">
              <div className="bg-white/5 rounded-xl px-3 py-2.5 border border-white/10">
                <div className="flex items-center gap-1.5 text-white/50 text-[10px] uppercase tracking-wider font-semibold">
                  <TrendingUp className="w-3 h-3" />
                  Total Recharged
                </div>
                <div className="text-white font-bold text-sm tabular-nums" data-testid="text-total-recharged">
                  {hideBalance ? "₹ ••••" : formatINR(totalRecharged)}
                </div>
              </div>
              <div className="bg-white/5 rounded-xl px-3 py-2.5 border border-white/10">
                <div className="flex items-center gap-1.5 text-white/50 text-[10px] uppercase tracking-wider font-semibold">
                  <FileText className="w-3 h-3" />
                  Documents
                </div>
                <div className="text-white font-bold text-sm tabular-nums" data-testid="text-documents-count">
                  {documentsCount}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/40 p-5 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Quick Actions</h2>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              Tap to start
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setLocation("/form")}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 p-4 text-left hover:shadow-lg hover:shadow-orange-100 hover:border-orange-200 transition-all"
              data-testid="action-aadhaar-print"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-md mb-3 group-hover:scale-110 transition-transform">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div className="font-bold text-slate-800 text-sm mb-0.5">Aadhaar Print</div>
              <div className="text-xs text-slate-500">Generate card</div>
              <ChevronRight className="absolute top-4 right-4 w-4 h-4 text-orange-400 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setLocation("/wallet")}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-4 text-left hover:shadow-lg hover:shadow-blue-100 hover:border-blue-200 transition-all"
              data-testid="action-wallet"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md mb-3 group-hover:scale-110 transition-transform">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <div className="font-bold text-slate-800 text-sm mb-0.5">Wallet</div>
              <div className="text-xs text-slate-500">Balance & history</div>
              <ChevronRight className="absolute top-4 right-4 w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setLocation("/wallet")}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 p-4 text-left hover:shadow-lg hover:shadow-emerald-100 hover:border-emerald-200 transition-all"
              data-testid="action-recharge"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md mb-3 group-hover:scale-110 transition-transform">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <div className="font-bold text-slate-800 text-sm mb-0.5">Recharge</div>
              <div className="text-xs text-slate-500">Add credits</div>
              <ChevronRight className="absolute top-4 right-4 w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 p-4 opacity-70 cursor-not-allowed">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center shadow-md mb-3">
                <Star className="w-5 h-5 text-white" />
              </div>
              <div className="font-bold text-slate-800 text-sm mb-0.5">Premium</div>
              <div className="text-xs text-slate-500">Coming soon</div>
              <span className="absolute top-3 right-3 text-[9px] font-bold bg-purple-200 text-purple-700 px-1.5 py-0.5 rounded-full">
                NEW
              </span>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/40 p-5 mb-4">
          <h2 className="text-sm font-bold text-slate-900 mb-4">Account Details</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-4 h-4 text-slate-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                  Full Name
                </div>
                <div className="text-sm font-semibold text-slate-800 truncate" data-testid="text-fullname">
                  {displayName}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-4 h-4 text-slate-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                  Email
                </div>
                <div className="text-sm font-semibold text-slate-800 truncate" data-testid="text-email">
                  {email}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <Shield className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                  Account Status
                </div>
                <div className="text-sm font-semibold text-emerald-600" data-testid="text-status">
                  Verified & Secure
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sign out */}
        <Button
          onClick={handleSignOut}
          variant="outline"
          className="w-full text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300 rounded-2xl py-6 font-semibold transition-all bg-white shadow-sm"
          data-testid="button-signout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>

        <div className="text-center mt-6 text-xs text-white/50">
          AadhaarPrint • Secure Portal
        </div>
      </div>

      <NotificationsPanel open={notifOpen} onOpenChange={setNotifOpen} />
    </div>
  );
}

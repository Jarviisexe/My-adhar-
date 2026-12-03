import { useState, type FormEvent } from "react";
import { useLocation, Link } from "wouter";
import { useSignIn } from "@clerk/react/legacy";
import { Loader2, Eye, EyeOff } from "lucide-react";

export default function SignInPage() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const [, setLocation] = useLocation();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isLoaded) return;
    setError(null);
    setSubmitting(true);
    try {
      const resp = await fetch(`${import.meta.env.BASE_URL}api/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ticket) {
        setError(data?.error || "Invalid username or password.");
        setSubmitting(false);
        return;
      }

      const result = await signIn.create({
        strategy: "ticket",
        ticket: data.ticket,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        setLocation("/profile");
      } else {
        console.warn("Sign-in incomplete:", result);
        setError(`Sign-in incomplete (status: ${result.status ?? "unknown"}).`);
        setSubmitting(false);
      }
    } catch (err: any) {
      const clerkError = err?.errors?.[0];
      const message =
        clerkError?.longMessage ||
        clerkError?.message ||
        err?.message ||
        "Invalid username or password.";
      setError(message);
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center bg-gradient-to-br from-slate-900 via-orange-950 to-slate-900 px-4 py-10">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-900/40">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
              </svg>
            </div>
            <span className="text-white font-bold text-xl">AadhaarPrint</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-8 pt-8 pb-2">
            <h1 className="text-2xl font-bold text-gray-900 text-center">Welcome back</h1>
            <p className="text-sm text-gray-500 text-center mt-1">
              Sign in to your AadhaarPrint account
            </p>
          </div>

          <form onSubmit={onSubmit} className="px-8 pt-6 pb-8 space-y-4" data-testid="form-signin">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Username or Email
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full border border-gray-300 bg-gray-50 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30 transition"
                placeholder="yourname or you@example.com"
                autoComplete="username"
                data-testid="input-identifier"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 bg-gray-50 rounded-xl px-4 py-2.5 pr-11 text-gray-900 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30 transition"
                  placeholder="Your password"
                  autoComplete="current-password"
                  data-testid="input-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-2.5 text-sm text-red-700" data-testid="text-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !isLoaded}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-xl py-3 shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              data-testid="button-signin"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="border-t border-gray-100 bg-gray-50/60 px-8 py-4 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/sign-up" className="text-orange-600 font-semibold hover:text-orange-700">
              Create one
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-orange-200/70 hover:text-orange-100">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

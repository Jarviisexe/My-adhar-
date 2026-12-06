import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Fingerprint, Shield, Zap, Star, ArrowRight, Lock, LogIn, LogOut, FolderOpen } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const { user, loading, configured, signInWithGoogle, signOut } = useAuth();

  async function goForm() {
    if (!configured) {
      setLocation("/form");
      return;
    }
    if (!user) {
      try {
        await signInWithGoogle();
        setLocation("/form");
      } catch (e: any) {
        alert(e?.message || "Login required");
      }
      return;
    }
    setLocation("/form");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-orange-950 to-slate-900 text-white overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-md mx-auto px-6 py-12 flex flex-col min-h-screen">
        {/* Nav */}
        <div className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Fingerprint className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-wide">AadhaarPrint</span>
          </div>
          <div className="flex items-center gap-2">
            {configured && !loading && user && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/saved")}
                className="border-white/20 text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl text-sm font-medium"
              >
                <FolderOpen className="w-3.5 h-3.5 mr-1" />
                My Cards
              </Button>
            )}
            {configured && !loading && !user && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => signInWithGoogle().catch((e) => alert(e.message))}
                className="border-white/20 text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl text-sm font-medium"
              >
                <LogIn className="w-3.5 h-3.5 mr-1" />
                Login
              </Button>
            )}
            {configured && !loading && user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut()}
                className="text-white/70 hover:text-white rounded-xl text-sm"
              >
                <LogOut className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => goForm()}
              className="border-white/20 text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl text-sm font-medium"
            >
              Start
            </Button>
          </div>
        </div>

        {/* Hero */}
        <div className="flex-1 flex flex-col justify-center text-center">
          <div className="inline-flex items-center gap-2 mx-auto mb-6 px-4 py-1.5 bg-orange-500/20 border border-orange-500/30 rounded-full text-orange-300 text-sm font-medium backdrop-blur-sm">
            <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
            <span>Trusted Aadhaar Printing Portal</span>
          </div>

          <h1 className="text-4xl font-extrabold leading-tight mb-5 tracking-tight">
            Your Aadhaar,
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">
              Printed Perfectly
            </span>
          </h1>

          <p className="text-white/65 text-base leading-relaxed mb-10 max-w-sm mx-auto">
            Generate a high-quality Aadhaar card print with your details in seconds. Secure, private, and easy to use.
          </p>

          <div className="space-y-3">
            <Button
              onClick={() => goForm()}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-4 text-base rounded-2xl shadow-lg shadow-orange-500/30 transition-all hover:shadow-orange-500/50 hover:-translate-y-0.5"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-14 grid grid-cols-3 gap-4">
          {[
            { icon: Shield, label: "100% Secure", sub: "Your data is private" },
            { icon: Zap, label: "Instant", sub: "Generate in seconds" },
            { icon: Lock, label: "Encrypted", sub: "End-to-end safe" },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="text-center p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
              <Icon className="w-5 h-5 text-orange-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-white/90">{label}</p>
              <p className="text-xs text-white/45 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-white/30 text-xs mt-8">
          By signing up, you agree to our{" "}
          <span
            className="text-orange-300/70 hover:text-orange-300 cursor-pointer underline"
            onClick={() => setLocation("/terms")}
          >
            Terms of Service
          </span>
          . Your data stays secure with us.
        </p>

        {/* Footer with policy links */}
        <div className="mt-8 pt-6 border-t border-white/10">
          <div className="flex items-center justify-center gap-3 text-xs text-white/50 flex-wrap">
            <span
              className="hover:text-orange-300 cursor-pointer transition-colors"
              onClick={() => setLocation("/contact")}
            >
              Contact Us
            </span>
            <span className="text-white/20">•</span>
            <span
              className="hover:text-orange-300 cursor-pointer transition-colors"
              onClick={() => setLocation("/terms")}
            >
              Terms & Conditions
            </span>
            <span className="text-white/20">•</span>
            <span
              className="hover:text-orange-300 cursor-pointer transition-colors"
              onClick={() => setLocation("/refund")}
            >
              Refund Policy
            </span>
            <span className="text-white/20">•</span>
            <span
              className="hover:text-orange-300 cursor-pointer transition-colors"
              onClick={() => setLocation("/privacy")}
            >
              Privacy Policy
            </span>
          </div>
          <p className="text-center text-white/30 text-xs mt-4">
            © {new Date().getFullYear()} AadhaarPrint. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

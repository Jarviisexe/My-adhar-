import { ReactNode } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Fingerprint, ArrowLeft } from "lucide-react";

interface PolicyLayoutProps {
  title: string;
  subtitle?: string;
  lastUpdated?: string;
  children: ReactNode;
}

export default function PolicyLayout({ title, subtitle, lastUpdated, children }: PolicyLayoutProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-orange-950 to-slate-900 text-white">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setLocation("/")}
          >
            <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Fingerprint className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-wide">AadhaarPrint</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/")}
            className="border-white/20 text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl text-sm"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Home
          </Button>
        </div>

        <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-10 mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3 tracking-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">
              {title}
            </span>
          </h1>
          {subtitle && (
            <p className="text-white/65 text-base mb-2">{subtitle}</p>
          )}
          {lastUpdated && (
            <p className="text-white/40 text-xs mb-6">Last updated: {lastUpdated}</p>
          )}
          <div className="prose prose-invert max-w-none text-white/80 leading-relaxed space-y-5">
            {children}
          </div>
        </div>

        <div className="text-center pb-8">
          <div className="flex items-center justify-center gap-4 text-xs text-white/50 flex-wrap">
            <span
              className="hover:text-orange-300 cursor-pointer"
              onClick={() => setLocation("/contact")}
            >
              Contact Us
            </span>
            <span className="text-white/20">•</span>
            <span
              className="hover:text-orange-300 cursor-pointer"
              onClick={() => setLocation("/terms")}
            >
              Terms & Conditions
            </span>
            <span className="text-white/20">•</span>
            <span
              className="hover:text-orange-300 cursor-pointer"
              onClick={() => setLocation("/refund")}
            >
              Refund Policy
            </span>
            <span className="text-white/20">•</span>
            <span
              className="hover:text-orange-300 cursor-pointer"
              onClick={() => setLocation("/privacy")}
            >
              Privacy Policy
            </span>
          </div>
          <p className="text-white/30 text-xs mt-4">
            © {new Date().getFullYear()} AadhaarPrint. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

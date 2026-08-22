import { Compass, Sparkles, MapPin, CheckCircle2, Shield } from "lucide-react";
import { LoginForm } from "@/features/auth/components/login-form";

export function LoginPage() {
  return (
    <div className="min-h-screen w-full bg-[#0B0D10] text-[#F7F8FA] flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 size-96 rounded-full bg-[#FF6B3D]/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 size-96 rounded-full bg-[#FFC87A]/10 blur-[120px] pointer-events-none" />

      {/* Unified Master Auth Card */}
      <div className="w-full max-w-5xl rounded-3xl border border-white/10 bg-[#1D2129] shadow-2xl overflow-hidden grid lg:grid-cols-12 relative z-10 my-auto">
        {/* Left Visual Showcase Panel */}
        <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between p-8 sm:p-10 text-white overflow-hidden">
          {/* Background Photography with Sunset Gradient Mask */}
          <img
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
            alt="Travel Adventure"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-black/60 to-black/40" />
          <div className="absolute inset-0 bg-[#FF6B3D]/15 mix-blend-overlay" />

          {/* Top Branding */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#FF6B3D] to-[#FFC87A] text-[#0B0D10] shadow-lg shadow-[#FF6B3D]/30 font-black">
              <Compass className="size-6" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-extrabold tracking-tight text-white">
                GlobeTrotter
              </h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#FFC87A]">
                Travel Planner
              </p>
            </div>
          </div>

          {/* Value Proposition */}
          <div className="relative z-10 space-y-6 my-auto py-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-black/40 backdrop-blur-md px-3.5 py-1 text-xs font-bold text-[#FFC87A] border border-white/15">
              <Sparkles className="size-3.5" />
              <span>Multi-City Travel Cloud</span>
            </div>

            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-white">
              Seamless travel planning from first thought to touchdown.
            </h2>

            <div className="space-y-3 text-xs sm:text-sm text-white/85">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span>Multi-city stops with date-invariant checking</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span>Live dynamic budget engine in Indian Rupees (₹)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span>Curated catalog across 30+ world destinations</span>
              </div>
            </div>
          </div>

          {/* Bottom Destination Snippet */}
          <div className="relative z-10 flex items-center justify-between pt-6 border-t border-white/15 text-xs text-white/80">
            <span className="flex items-center gap-1 font-medium">
              <MapPin className="size-3.5 text-[#FF6B3D]" /> Tokyo • Paris •
              Rome • Bali
            </span>
            <span className="flex items-center gap-1 font-bold text-white">
              <Shield className="size-3.5 text-emerald-400" /> Verified
            </span>
          </div>
        </div>

        {/* Right Authentication Form Panel */}
        <div className="lg:col-span-7 bg-[#1D2129] flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-white/5">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

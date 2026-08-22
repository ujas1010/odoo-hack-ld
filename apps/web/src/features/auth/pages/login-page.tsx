import { Compass, Sparkles, MapPin, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

export function LoginPage() {
  return (
    <main className="app-shell grid min-h-screen gap-8 lg:grid-cols-2 lg:items-center py-8">
      {/* Left Visual Branding Card */}
      <Card className="hidden min-h-[580px] justify-between bg-gradient-to-br from-primary via-primary-dark to-accent p-10 text-white rounded-3xl lg:flex flex-col shadow-2xl relative overflow-hidden border-none">
        {/* Background Ambient Blur */}
        <div className="absolute -top-20 -right-20 size-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 size-80 bg-black/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md text-white border border-white/20">
            <Compass className="size-7" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              GlobeTrotter
            </h2>
            <p className="text-xs font-semibold text-white/80 uppercase tracking-widest -mt-1">
              Next-Gen Travel Platform
            </p>
          </div>
        </div>

        {/* Middle Value Proposition */}
        <div className="space-y-6 relative z-10 my-auto py-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md px-3.5 py-1 text-xs font-bold text-white border border-white/20">
            <Sparkles className="size-3.5 text-amber-300" />
            <span>Interactive Multi-City Itineraries</span>
          </div>

          <h1 className="text-4xl leading-tight font-extrabold tracking-tight">
            Seamless travel planning from first thought to touchdown.
          </h1>

          <div className="space-y-3 text-sm text-white/90">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0" />
              <span>
                Multi-city stops with date-invariant timeline checking
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0" />
              <span>Dynamic on-read budget engine with category breakdown</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-300 shrink-0" />
              <span>Curated global catalog across 16+ world destinations</span>
            </div>
          </div>
        </div>

        {/* Bottom Destination Snippet */}
        <div className="flex items-center justify-between pt-6 border-t border-white/15 relative z-10 text-xs text-white/80">
          <span className="flex items-center gap-1.5 font-medium">
            <MapPin className="size-3.5 text-amber-300" /> Paris • Tokyo • Rome
            • New York • Bali
          </span>
          <span className="font-semibold text-white">v1.0 Ready</span>
        </div>
      </Card>

      {/* Right Login / Signup Container */}
      <div className="flex justify-center">
        <LoginForm />
      </div>
    </main>
  );
}

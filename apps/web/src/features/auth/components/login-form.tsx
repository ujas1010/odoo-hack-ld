import { Link } from "react-router-dom";
import { appRoutes } from "@template/shared";
import {
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  Sparkles,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuthForm } from "@/features/auth/hooks/use-login-form";

export function LoginForm() {
  const {
    mode,
    setMode,
    showPassword,
    setShowPassword,
    loginForm,
    signupForm,
    onLoginSubmit,
    onSignupSubmit,
    isPending,
    handleQuickFill,
  } = useAuthForm();

  return (
    <Card className="w-full max-w-md space-y-5 p-7 sm:p-8 rounded-2xl border border-white/10 shadow-2xl bg-[#1D2129]">
      {/* Top Header with Mode Tabs */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6B3D]/30 bg-[#13181F] px-3 py-0.5 text-xs font-semibold text-[#FF6B3D]">
            <Compass className="size-3 text-[#FF6B3D]" />
            <span>GlobeTrotter Cloud</span>
          </div>

          <div className="flex rounded-xl bg-[#13181F] p-1 text-xs font-semibold border border-white/5">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`rounded-lg px-3 py-1 transition-all cursor-pointer ${
                mode === "login"
                  ? "bg-[#FF6B3D]/15 text-[#FF6B3D] border border-[#FF6B3D]/30 shadow-xs font-bold"
                  : "text-[#A1A7B3] hover:text-[#F7F8FA]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`rounded-lg px-3 py-1 transition-all cursor-pointer ${
                mode === "signup"
                  ? "bg-[#FF6B3D]/15 text-[#FF6B3D] border border-[#FF6B3D]/30 shadow-xs font-bold"
                  : "text-[#A1A7B3] hover:text-[#F7F8FA]"
              }`}
            >
              Register
            </button>
          </div>
        </div>

        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#F7F8FA] tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#A1A7B3]">
            {mode === "login"
              ? "Access your saved multi-city itineraries and dynamic budgets."
              : "Start planning your dream global journeys in minutes."}
          </p>
        </div>
      </div>

      {/* 1-Click Quick Demo Accounts Bar */}
      {mode === "login" && (
        <div className="space-y-2 rounded-xl border border-[#FF6B3D]/25 bg-[#FF6B3D]/5 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#FF6B3D]">
            <span className="flex items-center gap-1 text-[11px]">
              <Sparkles className="size-3 text-[#FFC87A]" /> Quick Demo Login
              (1-Click)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handleQuickFill("demo")}
              className="rounded-xl border border-white/10 bg-[#13181F] px-2.5 py-1.5 text-xs font-medium text-[#F7F8FA] hover:border-[#FF6B3D]/40 transition-all text-left truncate cursor-pointer"
            >
              <span className="block font-bold text-xs text-[#F7F8FA]">
                Alex Rover
              </span>
              <span className="block text-[11px] text-[#A1A7B3] truncate">
                Demo Traveler
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill("admin")}
              className="rounded-xl border border-white/10 bg-[#13181F] px-2.5 py-1.5 text-xs font-medium text-[#F7F8FA] hover:border-[#FF6B3D]/40 transition-all text-left truncate cursor-pointer"
            >
              <span className="block font-bold text-xs text-[#F7F8FA]">
                Eleanor Vance
              </span>
              <span className="block text-[11px] text-[#A1A7B3] truncate">
                Admin Role
              </span>
            </button>
          </div>
        </div>
      )}

      {/* LOGIN FORM */}
      {mode === "login" ? (
        <form className="space-y-3.5" onSubmit={onLoginSubmit}>
          <div className="space-y-1">
            <label
              className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="login-email"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 size-4 text-[#6E7480]" />
              <Input
                id="login-email"
                placeholder="name@example.com"
                type="email"
                className="pl-10 text-xs sm:text-sm bg-[#13181F]"
                {...loginForm.register("email")}
              />
            </div>
            {loginForm.formState.errors.email && (
              <p className="text-xs text-rose-400">
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="login-password"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 size-4 text-[#6E7480]" />
              <Input
                id="login-password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                className="pl-10 pr-10 text-xs sm:text-sm bg-[#13181F]"
                {...loginForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-[#A1A7B3] hover:text-[#F7F8FA] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {loginForm.formState.errors.password && (
              <p className="text-xs text-rose-400">
                {loginForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-[#A1A7B3] cursor-pointer pt-0.5">
            <input
              className="size-3.5 rounded border border-white/10 accent-[#FF6B3D]"
              type="checkbox"
              {...loginForm.register("rememberMe")}
            />
            Keep me signed in on this device
          </label>

          <Button
            className="w-full font-bold shadow-md shadow-[#FF6B3D]/25 rounded-xl h-11 text-xs sm:text-sm"
            disabled={isPending}
            type="submit"
          >
            <span>
              {isPending ? "Authenticating..." : "Sign In to Workspace"}
            </span>
            <ArrowRight className="size-4 ml-1" />
          </Button>
        </form>
      ) : (
        /* SIGNUP FORM */
        <form className="space-y-3.5" onSubmit={onSignupSubmit}>
          <div className="space-y-1">
            <label
              className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="signup-name"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 size-4 text-[#6E7480]" />
              <Input
                id="signup-name"
                placeholder="Alex Rover"
                type="text"
                className="pl-10 text-xs sm:text-sm bg-[#13181F]"
                {...signupForm.register("name")}
              />
            </div>
            {signupForm.formState.errors.name && (
              <p className="text-xs text-rose-400">
                {signupForm.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="signup-email"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 size-4 text-[#6E7480]" />
              <Input
                id="signup-email"
                placeholder="name@example.com"
                type="email"
                className="pl-10 text-xs sm:text-sm bg-[#13181F]"
                {...signupForm.register("email")}
              />
            </div>
            {signupForm.formState.errors.email && (
              <p className="text-xs text-rose-400">
                {signupForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="signup-password"
            >
              Password (min 8 characters)
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 size-4 text-[#6E7480]" />
              <Input
                id="signup-password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                className="pl-10 pr-10 text-xs sm:text-sm bg-[#13181F]"
                {...signupForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-[#A1A7B3] hover:text-[#F7F8FA] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {signupForm.formState.errors.password && (
              <p className="text-xs text-rose-400">
                {signupForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <Button
            className="w-full font-bold shadow-md shadow-[#FF6B3D]/25 rounded-xl h-11 text-xs sm:text-sm"
            disabled={isPending}
            type="submit"
          >
            <span>{isPending ? "Creating Account..." : "Create Account"}</span>
            <ArrowRight className="size-4 ml-1" />
          </Button>
        </form>
      )}

      {/* Footer Navigation */}
      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-[#A1A7B3]">
        <Link
          className="font-medium text-[#FF6B3D] hover:underline flex items-center gap-1"
          to={appRoutes.home}
        >
          ← Back to Home
        </Link>
        <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
          <ShieldCheck className="size-3.5" /> Secure JWT Flow
        </span>
      </div>
    </Card>
  );
}

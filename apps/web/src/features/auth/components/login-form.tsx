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
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <div className="w-full space-y-6 p-6 sm:p-10 flex flex-col justify-between">
      {/* Mode Switcher Tabs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex rounded-xl bg-[#13181F] p-1 text-xs font-semibold border border-white/10">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`rounded-lg px-4 py-1.5 transition-all cursor-pointer text-xs font-bold ${
                mode === "login"
                  ? "bg-[#FF6B3D] text-white shadow-md shadow-[#FF6B3D]/30"
                  : "text-[#A1A7B3] hover:text-[#F7F8FA]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`rounded-lg px-4 py-1.5 transition-all cursor-pointer text-xs font-bold ${
                mode === "signup"
                  ? "bg-[#FF6B3D] text-white shadow-md shadow-[#FF6B3D]/30"
                  : "text-[#A1A7B3] hover:text-[#F7F8FA]"
              }`}
            >
              Register
            </button>
          </div>

          <span className="flex items-center gap-1 text-emerald-400 text-xs font-medium">
            <ShieldCheck className="size-4" /> Secure JWT
          </span>
        </div>

        <div>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#F7F8FA] tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#A1A7B3]">
            {mode === "login"
              ? "Access your saved multi-city itineraries and dynamic budgets."
              : "Start planning your dream global journeys in minutes."}
          </p>
        </div>
      </div>

      {/* 1-Click Quick Demo Accounts Bar */}
      {mode === "login" && (
        <div className="space-y-2 rounded-2xl border border-[#FF6B3D]/25 bg-[#FF6B3D]/5 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#FF6B3D]">
            <span className="flex items-center gap-1.5 font-bold">
              <Sparkles className="size-3.5 text-[#FFC87A]" /> 1-Click Demo
              Accounts
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleQuickFill("demo")}
              className="rounded-xl border border-white/10 bg-[#13181F] p-2.5 text-xs text-[#F7F8FA] hover:border-[#FF6B3D]/50 hover:bg-[#1D2129] transition-all text-left truncate cursor-pointer shadow-xs"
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
              className="rounded-xl border border-white/10 bg-[#13181F] p-2.5 text-xs text-[#F7F8FA] hover:border-[#FF6B3D]/50 hover:bg-[#1D2129] transition-all text-left truncate cursor-pointer shadow-xs"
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

      {/* Form Area */}
      {mode === "login" ? (
        <form className="space-y-4" onSubmit={onLoginSubmit}>
          <div className="space-y-1.5">
            <label
              className="text-xs font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="login-email"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[#6E7480]" />
              <Input
                id="login-email"
                placeholder="name@example.com"
                type="email"
                className="pl-11 h-11 text-sm bg-[#13181F] border-white/10 text-[#F7F8FA]"
                {...loginForm.register("email")}
              />
            </div>
            {loginForm.formState.errors.email && (
              <p className="text-xs text-rose-400">
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              className="text-xs font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="login-password"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[#6E7480]" />
              <Input
                id="login-password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                className="pl-11 pr-11 h-11 text-sm bg-[#13181F] border-white/10 text-[#F7F8FA]"
                {...loginForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A1A7B3] hover:text-[#F7F8FA] cursor-pointer"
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

          <label className="flex items-center gap-2.5 text-xs text-[#A1A7B3] cursor-pointer pt-1">
            <input
              className="size-4 rounded border border-white/10 accent-[#FF6B3D]"
              type="checkbox"
              {...loginForm.register("rememberMe")}
            />
            Keep me signed in on this device
          </label>

          <Button
            className="w-full font-bold shadow-lg shadow-[#FF6B3D]/25 rounded-xl h-12 text-sm sm:text-base mt-2"
            disabled={isPending}
            type="submit"
          >
            <span>
              {isPending ? "Authenticating..." : "Sign In to Workspace"}
            </span>
            <ArrowRight className="size-4.5 ml-1.5" />
          </Button>
        </form>
      ) : (
        /* SIGNUP FORM */
        <form className="space-y-4" onSubmit={onSignupSubmit}>
          <div className="space-y-1.5">
            <label
              className="text-xs font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="signup-name"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[#6E7480]" />
              <Input
                id="signup-name"
                placeholder="Alex Rover"
                type="text"
                className="pl-11 h-11 text-sm bg-[#13181F] border-white/10 text-[#F7F8FA]"
                {...signupForm.register("name")}
              />
            </div>
            {signupForm.formState.errors.name && (
              <p className="text-xs text-rose-400">
                {signupForm.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              className="text-xs font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="signup-email"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[#6E7480]" />
              <Input
                id="signup-email"
                placeholder="name@example.com"
                type="email"
                className="pl-11 h-11 text-sm bg-[#13181F] border-white/10 text-[#F7F8FA]"
                {...signupForm.register("email")}
              />
            </div>
            {signupForm.formState.errors.email && (
              <p className="text-xs text-rose-400">
                {signupForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              className="text-xs font-bold uppercase tracking-wider text-[#A1A7B3]"
              htmlFor="signup-password"
            >
              Password (min 8 characters)
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[#6E7480]" />
              <Input
                id="signup-password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                className="pl-11 pr-11 h-11 text-sm bg-[#13181F] border-white/10 text-[#F7F8FA]"
                {...signupForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A1A7B3] hover:text-[#F7F8FA] cursor-pointer"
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
            className="w-full font-bold shadow-lg shadow-[#FF6B3D]/25 rounded-xl h-12 text-sm sm:text-base mt-2"
            disabled={isPending}
            type="submit"
          >
            <span>{isPending ? "Creating Account..." : "Create Account"}</span>
            <ArrowRight className="size-4.5 ml-1.5" />
          </Button>
        </form>
      )}

      {/* Footer Navigation */}
      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#A1A7B3]">
        <Link
          className="font-semibold text-[#FF6B3D] hover:underline flex items-center gap-1"
          to={appRoutes.home}
        >
          ← Back to Home
        </Link>
        <span className="text-[#A1A7B3]">GlobeTrotter v1.0</span>
      </div>
    </div>
  );
}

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
    <Card className="w-full max-w-md space-y-6 p-8 rounded-3xl border border-white/20 shadow-2xl backdrop-blur-xl bg-surface/90">
      {/* Top Header with Mode Tabs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Compass className="size-3.5" />
            <span>GlobeTrotter Cloud</span>
          </div>

          <div className="flex rounded-xl bg-surface-muted p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`rounded-lg px-3 py-1 transition-all ${
                mode === "login"
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`rounded-lg px-3 py-1 transition-all ${
                mode === "signup"
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Register
            </button>
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            {mode === "login"
              ? "Access your saved multi-city itineraries and dynamic budgets."
              : "Start planning your dream global journeys in minutes."}
          </p>
        </div>
      </div>

      {/* 1-Click Quick Demo Accounts Bar */}
      {mode === "login" && (
        <div className="space-y-2 rounded-2xl border border-primary/20 bg-primary/5 p-3.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-primary">
            <span className="flex items-center gap-1">
              <Sparkles className="size-3" /> Quick Demo Login (1-Click)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleQuickFill("demo")}
              className="rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted hover:border-primary/40 transition-all text-left truncate"
            >
              <span className="block font-bold text-[11px]">Alex Rover</span>
              <span className="block text-[10px] text-muted-foreground truncate">
                Demo Traveler
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill("admin")}
              className="rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted hover:border-primary/40 transition-all text-left truncate"
            >
              <span className="block font-bold text-[11px]">Eleanor Vance</span>
              <span className="block text-[10px] text-muted-foreground truncate">
                Admin Role
              </span>
            </button>
          </div>
        </div>
      )}

      {/* LOGIN FORM */}
      {mode === "login" ? (
        <form className="space-y-4" onSubmit={onLoginSubmit}>
          <div className="space-y-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="login-email"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                id="login-email"
                placeholder="name@example.com"
                type="email"
                className="pl-9 text-sm"
                {...loginForm.register("email")}
              />
            </div>
            {loginForm.formState.errors.email && (
              <p className="text-xs text-danger">
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="login-password"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                id="login-password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                className="pl-9 pr-10 text-sm"
                {...loginForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {loginForm.formState.errors.password && (
              <p className="text-xs text-danger">
                {loginForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-xs text-muted-foreground cursor-pointer pt-1">
            <input
              className="size-4 rounded border border-border accent-primary"
              type="checkbox"
              {...loginForm.register("rememberMe")}
            />
            Keep me signed in on this device
          </label>

          <Button
            className="w-full font-bold shadow-lg shadow-primary/25 rounded-xl h-11"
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
        <form className="space-y-4" onSubmit={onSignupSubmit}>
          <div className="space-y-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="signup-name"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                id="signup-name"
                placeholder="Alex Rover"
                type="text"
                className="pl-9 text-sm"
                {...signupForm.register("name")}
              />
            </div>
            {signupForm.formState.errors.name && (
              <p className="text-xs text-danger">
                {signupForm.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="signup-email"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                id="signup-email"
                placeholder="name@example.com"
                type="email"
                className="pl-9 text-sm"
                {...signupForm.register("email")}
              />
            </div>
            {signupForm.formState.errors.email && (
              <p className="text-xs text-danger">
                {signupForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="signup-password"
            >
              Password (min 8 characters)
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                id="signup-password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                className="pl-9 pr-10 text-sm"
                {...signupForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {signupForm.formState.errors.password && (
              <p className="text-xs text-danger">
                {signupForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <Button
            className="w-full font-bold shadow-lg shadow-primary/25 rounded-xl h-11"
            disabled={isPending}
            type="submit"
          >
            <span>{isPending ? "Creating Account..." : "Create Account"}</span>
            <ArrowRight className="size-4 ml-1" />
          </Button>
        </form>
      )}

      {/* Footer Navigation */}
      <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
        <Link
          className="font-medium text-primary hover:underline flex items-center gap-1"
          to={appRoutes.home}
        >
          ← Back to Home
        </Link>
        <span className="flex items-center gap-1 text-success">
          <ShieldCheck className="size-3.5" /> Secure JWT Flow
        </span>
      </div>
    </Card>
  );
}

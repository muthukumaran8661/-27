"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Shield,
  X,
} from "lucide-react";

export default function AdminLoginClient({
  authConfigured,
}: {
  authConfigured: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter your admin email/username and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Sign in failed. Please check your credentials.");
        return;
      }

      router.push(data.redirectTo || "/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#100B08] flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Subtle royal backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src="/images/hero-palace.jpg"
          alt=""
          className="h-full w-full object-cover opacity-15"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#100B08]/95 via-[#100B08]/85 to-[#100B08]" />
        <div className="absolute inset-0 bg-circuit-subtle opacity-30" />
      </div>

      {/* Ornamental border frame */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-md royal-card p-8 sm:p-10 rounded-[2px]"
      >
        <span className="absolute top-2 left-2 h-4 w-4 border-t border-l border-[#D4AF37]/60" />
        <span className="absolute top-2 right-2 h-4 w-4 border-t border-r border-[#D4AF37]/60" />
        <span className="absolute bottom-2 left-2 h-4 w-4 border-b border-l border-[#D4AF37]/60" />
        <span className="absolute bottom-2 right-2 h-4 w-4 border-b border-r border-[#D4AF37]/60" />

        {/* Royal Branding */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 inline-flex items-center justify-center p-1 rounded-full border border-[#D4AF37]/45 bg-[#100B08]">
            <img
              src="/images/royal-emblem.jpg"
              alt="AATHIRAI '27 Royal Crown Emblem"
              className="h-16 w-16 rounded-full object-cover mix-blend-lighten"
            />
          </div>
          <p className="font-tamil text-xl font-bold text-[#D4AF37]">
            ஆதிரை ’27
          </p>
          <h1 className="font-royal text-2xl font-semibold tracking-[0.2em] text-[#F5E6C8] mt-0.5">
            AATHIRAI &apos;27
          </h1>
          <p className="mt-1 font-royal text-[10px] tracking-[0.28em] uppercase text-[#D4AF37]/85">
            The Beginning of Brilliance
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 border border-[#D4AF37]/30 bg-[#4A1018]/40 text-[10px] font-royal tracking-[0.22em] uppercase text-[#F5E6C8]/90">
            <Shield className="h-3 w-3 text-[#D4AF37]" />
            Administrator Portal
          </div>
        </div>

        {!authConfigured ? (
          <div className="mb-6 p-4 border border-[#D4AF37]/45 bg-[#4A1018]/45 text-xs text-[#F5E6C8]/90 leading-relaxed space-y-2">
            <p className="font-semibold text-[#D4AF37]">
              Server Authentication Not Configured
            </p>
            <p>
              Set <code className="text-[#D4AF37]">ADMIN_EMAIL</code>,{" "}
              <code className="text-[#D4AF37]">ADMIN_PASSWORD</code> (or{" "}
              <code className="text-[#D4AF37]">ADMIN_PASSWORD_HASH</code>), and{" "}
              <code className="text-[#D4AF37]">ADMIN_SESSION_SECRET</code> in{" "}
              <code className="px-1 bg-black/40 text-[#D4AF37]">.env.local</code>,
              then restart the server.
            </p>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mb-5 p-3.5 border border-red-400/45 bg-[#4A1018]/70 text-xs text-[#F5E6C8] leading-relaxed"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <label className="block">
            <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
              Admin Email / Username
            </span>
            <div className="relative">
              <Mail className="h-4 w-4 text-[#D4AF37]/65 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email or username"
                className="w-full pl-10 pr-4 py-3 bg-[#100B08] border border-[#A77B32]/50 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
              />
            </div>
          </label>

          <label className="block">
            <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
              Password
            </span>
            <div className="relative">
              <Lock className="h-4 w-4 text-[#D4AF37]/65 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full pl-10 pr-11 py-3 bg-[#100B08] border border-[#A77B32]/50 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D4AF37]/75 hover:text-[#D4AF37] p-1 cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between text-xs gap-2">
            <label className="inline-flex items-center gap-2 text-[#F5E6C8]/80 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#D4AF37] h-3.5 w-3.5"
              />
              Remember me (7 days)
            </label>

            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="text-[#D4AF37]/85 hover:text-[#D4AF37] underline underline-offset-4 cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || !authConfigured}
            className="w-full royal-btn-primary py-3.5 font-royal text-xs font-semibold tracking-[0.24em] uppercase rounded-[2px] inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <Shield className="h-4 w-4" />
                Login to Dashboard
              </>
            )}
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#D4AF37]/15 flex items-center justify-between text-xs text-[#F5E6C8]/65">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-[#D4AF37] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>
          <span className="text-[10px] tracking-[0.14em] uppercase text-[#D4AF37]/65">
            Protected Route
          </span>
        </div>
      </motion.div>

      {/* Forgot Password Info Modal */}
      <AnimatePresence>
        {forgotOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setForgotOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md bg-[#140e0b] border border-[#D4AF37]/45 p-6 sm:p-8 rounded-[2px] relative"
            >
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="absolute top-4 right-4 text-[#D4AF37]/80 hover:text-[#D4AF37] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2.5 text-[#D4AF37] mb-3">
                <KeyRound className="h-5 w-5" />
                <h2 className="font-royal text-base font-semibold tracking-[0.14em] uppercase">
                  Administrator Password Reset
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#F5E6C8]/80 leading-relaxed">
                For security, administrator passwords are managed exclusively on
                the server via environment variables rather than public reset
                emails.
              </p>
              <ol className="mt-4 space-y-2 text-xs text-[#F5E6C8]/75 list-decimal list-inside">
                <li>
                  Open <code className="text-[#D4AF37]">.env.local</code> (or
                  your hosting platform&apos;s Environment Variables).
                </li>
                <li>
                  Update <code className="text-[#D4AF37]">ADMIN_PASSWORD</code>{" "}
                  (or <code className="text-[#D4AF37]">ADMIN_PASSWORD_HASH</code>
                  ).
                </li>
                <li>Restart the application server to apply the change.</li>
              </ol>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="mt-6 w-full royal-btn-secondary py-2.5 text-xs font-royal tracking-[0.2em] uppercase rounded-[2px] cursor-pointer"
              >
                Understood
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

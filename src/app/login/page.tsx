"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PlaneTakeoff, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = params.get("redirect") || "/";
  const { signIn, demoMode } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    const result = await signIn(email, password);
    if (result.ok) {
      router.push(redirectTo);
    } else {
      setStatus("error");
      setErrorMsg(result.error ?? "Something went wrong. Please try again.");
    }
  };

  const inputClass =
    "w-full bg-board border border-hairline rounded-sm px-3 py-2.5 text-sm text-paper focus:outline-none focus:border-amber font-mono";
  const labelClass = "block text-xs font-mono uppercase tracking-widest text-slate mb-1.5";

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8 group">
          <PlaneTakeoff
            size={22}
            className="text-amber transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
          <span className="font-mono text-xl tracking-tight text-paper">RUNWAY</span>
        </Link>

        <div className="bg-board-raised border border-hairline rounded-sm p-7">
          <p className="font-mono text-xs uppercase tracking-widest text-amber mb-1">
            Gate access
          </p>
          <h1 className="font-mono text-2xl text-paper mb-1">Sign in</h1>
          <p className="text-slate text-sm mb-6">
            Check in to post roles, track applications, and pick up where you left off.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass}>Email</label>
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className={labelClass}>Password</label>
              <div className="relative">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pr-10`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate hover:text-paper"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {status === "error" && (
              <p className="text-urgent text-xs font-mono">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full font-mono text-xs uppercase tracking-widest bg-amber text-board py-3 rounded-sm hover:bg-amber/90 transition-colors disabled:opacity-60"
            >
              {status === "submitting" ? "Checking in…" : "Check in →"}
            </button>
          </form>

          {demoMode && (
            <p className="text-slate text-[11px] font-mono mt-5 leading-relaxed">
              Demo mode: no Supabase project is connected, so accounts are stored only in
              this browser.
            </p>
          )}
        </div>

        <p className="text-center text-slate text-sm mt-6">
          New here?{" "}
          <Link
            href={`/signup${redirectTo !== "/" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
            className="text-amber hover:underline"
          >
            Create a boarding pass
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

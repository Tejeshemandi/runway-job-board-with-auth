"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PlaneTakeoff, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = params.get("redirect") || "/";
  const { signUp, demoMode } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "confirm">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      setStatus("error");
      setErrorMsg("Password needs to be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setStatus("error");
      setErrorMsg("Passwords don't match.");
      return;
    }

    setStatus("submitting");
    const result = await signUp(name, email, password);
    if (result.ok && result.needsConfirmation) {
      setStatus("confirm");
    } else if (result.ok) {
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
            New passenger
          </p>
          <h1 className="font-mono text-2xl text-paper mb-1">Create your boarding pass</h1>
          <p className="text-slate text-sm mb-6">
            One account to post roles and apply — no more filling in your details twice.
          </p>

          {status === "confirm" ? (
            <div className="py-4 text-center">
              <p className="font-mono text-signal text-lg mb-2">✓ Almost there</p>
              <p className="text-slate text-sm mb-5">
                We&apos;ve sent a confirmation link to <span className="text-paper">{email}</span>.
                Confirm your email, then come back and sign in.
              </p>
              <Link
                href="/login"
                className="font-mono text-xs uppercase tracking-widest border border-hairline px-4 py-2 rounded-sm hover:border-amber hover:text-amber transition-colors"
              >
                Go to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={labelClass}>Full name</label>
                <input
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Ada Lovelace"
                />
              </div>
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
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-10`}
                    placeholder="At least 6 characters"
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
              <div>
                <label className={labelClass}>Confirm password</label>
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>

              {status === "error" && (
                <p className="text-urgent text-xs font-mono">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full font-mono text-xs uppercase tracking-widest bg-amber text-board py-3 rounded-sm hover:bg-amber/90 transition-colors disabled:opacity-60"
              >
                {status === "submitting" ? "Filing…" : "Create account →"}
              </button>
            </form>
          )}

          {demoMode && status !== "confirm" && (
            <p className="text-slate text-[11px] font-mono mt-5 leading-relaxed">
              Demo mode: no Supabase project is connected, so accounts are stored only in
              this browser.
            </p>
          )}
        </div>

        {status !== "confirm" && (
          <p className="text-center text-slate text-sm mt-6">
            Already have a pass?{" "}
            <Link
              href={`/login${redirectTo !== "/" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
              className="text-amber hover:underline"
            >
              Sign in
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}

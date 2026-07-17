"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ReactNode } from "react";

interface AuthGateProps {
  children: ReactNode;
  /** Eyebrow shown above the gate title. */
  eyebrow?: string;
  /** Gate title, e.g. "Sign in to post a role". */
  title?: string;
  /** Supporting copy under the title. */
  description?: string;
}

export default function AuthGate({
  children,
  eyebrow = "Gate access",
  title = "Sign in to continue",
  description = "You'll need an account to do this — it only takes a moment.",
}: AuthGateProps) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return (
      <div className="py-16 text-center font-mono text-slate text-sm">
        Checking your boarding pass…
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(pathname || "/");
    return (
      <div className="max-w-md mx-auto text-center border border-hairline bg-board-raised rounded-sm px-8 py-12">
        <div className="w-11 h-11 rounded-full bg-hairline flex items-center justify-center mx-auto mb-5">
          <LockKeyhole size={18} className="text-amber" />
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-amber mb-1">
          {eyebrow}
        </p>
        <h2 className="font-mono text-xl text-paper mb-2">{title}</h2>
        <p className="text-slate text-sm mb-7">{description}</p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href={`/login?redirect=${redirect}`}
            className="font-mono text-xs uppercase tracking-widest bg-amber text-board px-5 py-2.5 rounded-sm hover:bg-amber/90 transition-colors"
          >
            Sign in
          </Link>
          <Link
            href={`/signup?redirect=${redirect}`}
            className="font-mono text-xs uppercase tracking-widest border border-hairline px-5 py-2.5 rounded-sm hover:border-amber hover:text-amber transition-colors"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

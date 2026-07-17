"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlaneTakeoff, ChevronDown, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const initial = user?.name?.trim()?.[0]?.toUpperCase() ?? "?";

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    router.push("/");
  };

  return (
    <header className="border-b border-hairline bg-board-raised">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <PlaneTakeoff
            size={20}
            className="text-amber transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
          <span className="font-mono text-lg tracking-tight text-paper">
            RUNWAY
          </span>
        </Link>

        <nav className="flex items-center gap-6 font-mono text-xs uppercase tracking-widest text-slate">
          <Link href="/" className="hover:text-amber transition-colors">
            Departures
          </Link>
          <Link href="/saved" className="hover:text-amber transition-colors">
            Saved
          </Link>
          <Link
            href="/post"
            className="hover:text-amber transition-colors border border-hairline px-3 py-1.5 rounded-sm text-paper"
          >
            + Post a role
          </Link>

          {loading ? (
            <span className="w-16 h-4 rounded-sm bg-hairline animate-pulse" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 border border-hairline rounded-sm pl-1.5 pr-2.5 py-1.5 hover:border-amber transition-colors normal-case tracking-normal"
              >
                <span className="w-6 h-6 rounded-full bg-amber text-board flex items-center justify-center font-mono text-[11px] font-semibold uppercase tracking-normal">
                  {initial}
                </span>
                <span className="text-paper text-xs max-w-[9rem] truncate">
                  {user.name || user.email}
                </span>
                <ChevronDown size={13} className="text-slate" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-board-raised border border-hairline rounded-sm shadow-lg overflow-hidden z-50 normal-case tracking-normal">
                  <div className="px-3 py-2.5 border-b border-hairline">
                    <p className="text-paper text-xs truncate">{user.email}</p>
                    <p className="text-slate text-[10px] uppercase tracking-widest mt-0.5">
                      Passenger
                    </p>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-slate hover:text-urgent hover:bg-board transition-colors"
                  >
                    <LogOut size={13} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 hover:text-amber transition-colors text-paper"
            >
              <UserIcon size={13} />
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

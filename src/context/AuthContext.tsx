"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  /** Set when Supabase requires email confirmation before sign-in works. */
  needsConfirmation?: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  /** True when running without Supabase env vars — accounts live in this browser only. */
  demoMode: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_USERS_KEY = "runway_demo_users";
const DEMO_SESSION_KEY = "runway_demo_session";

type DemoUserRecord = { id: string; name: string; password: string };

function readDemoUsers(): Record<string, DemoUserRecord> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(DEMO_USERS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function writeDemoUsers(users: Record<string, DemoUserRecord>) {
  window.localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
}

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data }) => {
        const u = data.session?.user;
        setUser(
          u
            ? {
                id: u.id,
                name: (u.user_metadata?.name as string) || u.email || "Passenger",
                email: u.email ?? "",
              }
            : null
        );
        setLoading(false);
      });

      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        const u = session?.user;
        setUser(
          u
            ? {
                id: u.id,
                name: (u.user_metadata?.name as string) || u.email || "Passenger",
                email: u.email ?? "",
              }
            : null
        );
      });

      return () => sub.subscription.unsubscribe();
    }

    // Demo mode: no Supabase configured, so sessions live in localStorage.
    try {
      const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
      setUser(raw ? (JSON.parse(raw) as AuthUser) : null);
    } catch {
      setUser(null);
    }
    setLoading(false);
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const cleanEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) return { ok: false, error: error.message };
      const u = data.user;
      if (u) {
        setUser({
          id: u.id,
          name: (u.user_metadata?.name as string) || u.email || "Passenger",
          email: u.email ?? "",
        });
      }
      return { ok: true };
    }

    const users = readDemoUsers();
    const record = users[cleanEmail];
    if (!record || record.password !== password) {
      return { ok: false, error: "That email and password don't match our records." };
    }
    const sessionUser: AuthUser = { id: record.id, name: record.name, email: cleanEmail };
    window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return { ok: true };
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { name: cleanName } },
        });
        if (error) return { ok: false, error: error.message };

        if (!data.session) {
          // Email confirmation is required before a session exists.
          return { ok: true, needsConfirmation: true };
        }

        const u = data.user;
        if (u) {
          setUser({ id: u.id, name: cleanName || u.email || "Passenger", email: u.email ?? "" });
        }
        return { ok: true };
      }

      const users = readDemoUsers();
      if (users[cleanEmail]) {
        return { ok: false, error: "An account with this email already exists." };
      }
      const id = makeId();
      users[cleanEmail] = { id, name: cleanName, password };
      writeDemoUsers(users);
      const sessionUser: AuthUser = { id, name: cleanName, email: cleanEmail };
      window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return { ok: true };
    },
    []
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, demoMode: !isSupabaseConfigured, signIn, signUp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

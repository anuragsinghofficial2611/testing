"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  apiFetch,
  type SessionPayload,
  type User,
  type XAccount,
} from "@/lib/api";

interface AuthContextValue {
  user: User | null;
  xAccount: XAccount | null;
  loading: boolean;
  refreshSession: () => Promise<void>;
  setUser: (user: User | null) => void;
  setXAccount: (xAccount: XAccount | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [xAccount, setXAccount] = useState<XAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiFetch<SessionPayload>("/auth/session");
      setUser(data.authenticated ? data.user : null);
      setXAccount(data.authenticated ? data.xAccount : null);
    } catch {
      setUser(null);
      setXAccount(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiFetch<SessionPayload>("/auth/session");
        if (!active) return;
        setUser(data.authenticated ? data.user : null);
        setXAccount(data.authenticated ? data.xAccount : null);
      } catch {
        if (!active) return;
        setUser(null);
        setXAccount(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setXAccount(null);
      router.push("/login");
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        xAccount,
        loading,
        refreshSession,
        setUser,
        setXAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--fg)]">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--fg)]" />
          Verifying session
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

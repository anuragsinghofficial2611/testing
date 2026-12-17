"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, Unplug } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";

type LinkedInAccount = {
  id: string;
  name: string;
  email: string | null;
  profile_image_url: string | null;
  expiresAt: number | null;
  connectedAt: string;
};

function LinkedInIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.58c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.68H9.34V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zm1.78 13.02H3.56V9h3.56v11.45z" />
    </svg>
  );
}

export function LinkedInConnectionPanel({ returnPath = "/connections" }: { returnPath?: string }) {
  const { refreshSession } = useAuth();
  const searchParams = useSearchParams();
  const [account, setAccount] = useState<LinkedInAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadStatus = async () => {
    try {
      const result = await apiFetch<{ connected: boolean; user: LinkedInAccount | null }>("/api/linkedin/status");
      setAccount(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load LinkedIn status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadStatus(); }, []);
  useEffect(() => {
    if (searchParams.get("linkedin") === "connected") {
      setNotice("Your LinkedIn profile is connected.");
      void loadStatus();
      void refreshSession();
    }
    const callbackError = searchParams.get("linkedin_error");
    if (callbackError) setError(callbackError);
  }, [searchParams, refreshSession]);

  const connect = async () => {
    setConnecting(true); setError(""); setNotice("");
    try {
      const result = await apiFetch<{ authUrl: string }>(`/auth/linkedin?next=${encodeURIComponent(returnPath)}`);
      if (!result.authUrl) throw new Error("LinkedIn authorization URL was not returned.");
      window.location.assign(result.authUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start LinkedIn authorization.");
      setConnecting(false);
    }
  };

  const disconnect = async () => {
    setDisconnecting(true); setError("");
    try {
      await apiFetch("/api/linkedin/disconnect", { method: "POST" });
      setAccount(null);
      setNotice("LinkedIn has been disconnected. Your X connection is unchanged.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not disconnect LinkedIn.");
    } finally { setDisconnecting(false); }
  };

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border)]"><LinkedInIcon size={19} /></div>
          <div>
            <h2 className="font-semibold">LinkedIn</h2>
            <p className="text-xs text-[var(--fg-muted)]">Personal profile publishing</p>
          </div>
        </div>
        <span className="rounded-sm border border-[var(--border)] px-2 py-1 font-mono text-[10px] uppercase tracking-wider">
          {loading ? "Checking" : account ? "Connected" : "Not connected"}
        </span>
      </div>
      {error && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-red-600"><AlertCircle size={15} />{error}</p>}
      {notice && <p role="status" className="mt-4 flex items-start gap-2 text-sm text-emerald-600"><CheckCircle2 size={15} />{notice}</p>}
      {account && (
        <div className="mt-5 flex items-center gap-3 border-y border-[var(--border)] py-4">
          {account.profile_image_url ? <img src={account.profile_image_url} alt="" className="h-10 w-10 rounded-full object-cover" /> : <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-subtle)]"><LinkedInIcon size={18} /></div>}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{account.name}</p>
            <p className="truncate text-xs text-[var(--fg-muted)]">{account.email || account.id}</p>
          </div>
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        {!account ? (
          <button onClick={connect} disabled={connecting || loading} className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-sm text-[var(--accent-fg)] disabled:opacity-50">
            {connecting ? <Loader2 size={14} className="animate-spin" /> : <LinkedInIcon size={14} />} Connect LinkedIn
          </button>
        ) : (
          <>
            <button onClick={connect} disabled={connecting || disconnecting} className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-sm disabled:opacity-50">
              {connecting ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Reconnect
            </button>
            <button onClick={disconnect} disabled={disconnecting} className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 disabled:opacity-50">
              {disconnecting ? <Loader2 size={14} className="animate-spin" /> : <Unplug size={14} />} Disconnect
            </button>
          </>
        )}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-[var(--fg-muted)]">
        Uses LinkedIn OAuth with OpenID Connect profile access and the Share on LinkedIn permission. Tokens stay on the server. LinkedIn token refresh is not assumed; reconnect when the access token expires.
      </p>
    </section>
  );
}

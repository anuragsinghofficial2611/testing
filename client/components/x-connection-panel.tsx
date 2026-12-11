"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Unplug,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { XLogo } from "@/components/icons";
import { apiFetch } from "@/lib/api";

const SCOPES = ["tweet.read", "tweet.write", "users.read", "offline.access"];

export function XConnectionPanel({ returnPath = "/connections" }: { returnPath?: string }) {
  const { user, xAccount, refreshSession } = useAuth();
  const searchParams = useSearchParams();

  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const xParam = searchParams.get("x") || searchParams.get("connected");
  const xErrorParam = searchParams.get("x_error") || "";
  const isJustConnected = xParam === "connected" || xParam === "1";

  useEffect(() => {
    if (isJustConnected) {
      void refreshSession();
    }
  }, [isJustConnected, refreshSession]);

  const displayedError = error || xErrorParam;
  const displayedNotice =
    notice || (isJustConnected ? "Your X account is connected and ready to publish." : "");

  const handleConnect = async () => {
    setConnecting(true);
    setError("");
    setNotice("");

    try {
      const data = await apiFetch<{ authUrl: string }>(
        `/auth/x?next=${encodeURIComponent(returnPath)}`
      );
      if (!data.authUrl) {
        throw new Error("The server did not return an X authorization URL.");
      }
      window.location.href = data.authUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start X authorization.");
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    setError("");
    setNotice("");

    try {
      await apiFetch("/auth/x/disconnect", { method: "POST" });
      await refreshSession();
      setConfirmDisconnect(false);
      setNotice("X account disconnected from your PostX profile.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to disconnect X account.");
    } finally {
      setDisconnecting(false);
    }
  };

  const formatExpiry = (expiresAt: number | null) => {
    if (!expiresAt) return "Unknown";
    return new Date(expiresAt).toLocaleString();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-[var(--border)] pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
          Publishing Channel · OAuth 2.0 PKCE
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          X Account Connection
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)]">
          Your PostX login (<span className="font-mono text-[var(--fg)]">{user?.email}</span>) and
          your X publishing credentials are separate. Connect an X account below to publish posts
          directly from the studio.
        </p>
      </div>

      {displayedError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{displayedError}</span>
        </div>
      )}

      {displayedNotice && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          <span>{displayedNotice}</span>
        </div>
      )}

      <div className="grid gap-px overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--border)] md:grid-cols-12">
        {/* Left: Account status & actions */}
        <div className="bg-[var(--surface)] p-6 md:col-span-7">
          {xAccount ? (
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-sm border border-[var(--border)] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[var(--fg)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Connected
                  </span>
                  <span className="font-mono text-xs text-[var(--fg-subtle)]">
                    ID {xAccount.id}
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-4">
                  {xAccount.profile_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={xAccount.profile_image_url}
                      alt={xAccount.name}
                      className="h-12 w-12 rounded-full border border-[var(--border)] object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--fg)] text-[var(--bg)]">
                      <XLogo size={20} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold">{xAccount.name}</h2>
                    <p className="truncate font-mono text-sm text-[var(--fg-muted)]">
                      @{xAccount.username}
                    </p>
                  </div>
                </div>

                <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-5 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-mono uppercase tracking-wider text-[var(--fg-subtle)]">
                      Connected
                    </dt>
                    <dd className="mt-1 text-[var(--fg)]">
                      {new Date(xAccount.connectedAt).toLocaleDateString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono uppercase tracking-wider text-[var(--fg-subtle)]">
                      Token Refresh
                    </dt>
                    <dd className="mt-1 text-[var(--fg)]">
                      {xAccount.hasRefreshToken ? "Automatic (offline.access)" : "Single-session"}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-mono uppercase tracking-wider text-[var(--fg-subtle)]">
                      Access Token Expiry
                    </dt>
                    <dd className="mt-1 font-mono text-[var(--fg)]">
                      {formatExpiry(xAccount.expiresAt)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90"
                >
                  Open Studio
                  <ArrowRight size={14} />
                </Link>

                <button
                  type="button"
                  onClick={handleConnect}
                  disabled={connecting || disconnecting}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
                >
                  {connecting ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <RefreshCw size={13} />
                  )}
                  Reconnect
                </button>

                {!confirmDisconnect ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDisconnect(true)}
                    disabled={connecting || disconnecting}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-xs text-[var(--fg-muted)] transition-colors hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Unplug size={13} />
                    Disconnect
                  </button>
                ) : (
                  <div className="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      disabled={disconnecting}
                      className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      {disconnecting ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        "Confirm disconnect"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDisconnect(false)}
                      className="text-xs text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)]">
                  <XLogo size={20} />
                </div>
                <h2 className="mt-5 text-lg font-semibold tracking-tight">
                  No X account connected
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                  Authorize PostX via X OAuth 2.0 with PKCE to publish posts on your behalf. You
                  can still draft and edit posts in the studio before connecting.
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleConnect}
                  disabled={connecting}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
                >
                  {connecting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Redirecting to X...
                    </>
                  ) : (
                    <>
                      <XLogo size={14} />
                      Connect X Account
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Security & Scopes */}
        <div className="bg-[var(--surface-subtle)] p-6 md:col-span-5">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
            Security & Permissions
          </h3>

          <ul className="mt-4 space-y-4 text-xs leading-relaxed text-[var(--fg-muted)]">
            <li className="flex items-start gap-2.5">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[var(--fg)]" />
              <span>
                <strong className="font-medium text-[var(--fg)]">PKCE Authorization</strong> —
                One-time state and SHA-256 code challenge verified on the server.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock size={15} className="mt-0.5 shrink-0 text-[var(--fg)]" />
              <span>
                <strong className="font-medium text-[var(--fg)]">Server-side Token Vault</strong>{" "}
                — Access and refresh tokens are stored per user on the backend and never sent to
                browser JavaScript.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <KeyRound size={15} className="mt-0.5 shrink-0 text-[var(--fg)]" />
              <span>
                <strong className="font-medium text-[var(--fg)]">Revocable Anytime</strong> —
                Disconnect here or revoke access inside your X Security settings.
              </span>
            </li>
          </ul>

          <div className="mt-6 border-t border-[var(--border)] pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
              Requested Scopes
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {SCOPES.map((scope) => (
                <span
                  key={scope}
                  className="rounded-sm border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg-muted)]"
                >
                  {scope}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

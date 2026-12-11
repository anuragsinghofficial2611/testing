"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { PostXMark, XLogo } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-provider";
import { MAX_POST_LENGTH, weightedLength } from "@/lib/x-text";

const SAMPLE_PRESETS = [
  "Shipped PostX v1 today: separate app sessions, PKCE X connection, and a monochrome writing studio with zero clutter.",
  "Most writing tools optimize for volume. The hardest part of posting on X is cutting a vague paragraph down to one sharp sentence.",
];

export function LandingView() {
  const { user, loading } = useAuth();
  const [sampleText, setSampleText] = useState(SAMPLE_PRESETS[0]);

  const charCount = useMemo(() => weightedLength(sampleText), [sampleText]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      {/* Header */}
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-sm font-semibold">
            <PostXMark size={18} />
            <span>PostX</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            {!loading && user ? (
              <Link
                href="/dashboard"
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90"
              >
                Open Studio
                <ArrowRight size={13} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-8 items-center rounded-md px-3 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90"
                >
                  Get started
                  <ArrowRight size={13} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <section className="relative border-b border-[var(--border)]">
        <div className="bg-hairline-grid pointer-events-none absolute inset-0 opacity-35" />

        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--fg-subtle)]">
              AI Publishing Studio for X
            </p>
            <h1 className="mt-4 font-serif text-5xl leading-[1.02] tracking-tight sm:text-6xl">
              Publish sharper thoughts{" "}
              <span className="italic text-[var(--fg-muted)]">on X.</span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
              PostX pairs AI-assisted drafting and an exact X character-weighted editor
              with secure, user-isolated X OAuth 2.0 PKCE publishing. Built without noise.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={user ? "/dashboard" : "/register"}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90"
              >
                {user ? "Go to Studio" : "Start writing"}
                <ArrowRight size={15} />
              </Link>
              <Link
                href={user ? "/connections" : "/login"}
                className="inline-flex h-10 items-center rounded-md border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)]"
              >
                {user ? "Manage X connection" : "Sign in"}
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] text-[var(--fg-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Check size={12} className="text-[var(--fg)]" />
                Google, GitHub &amp; Email Auth
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={12} className="text-[var(--fg)]" />
                Isolated X PKCE Tokens
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={12} className="text-[var(--fg)]" />
                Light &amp; Dark Modes
              </span>
            </div>
          </div>

          {/* Interactive Live Composer Sandbox */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--fg-muted)]">
                  <XLogo size={12} />
                  <span>Interactive Studio Preview</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {SAMPLE_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSampleText(preset)}
                      className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                        sampleText === preset
                          ? "border-[var(--border-strong)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                      }`}
                    >
                      Example {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5">
                <label htmlFor="landing-try-editor" className="sr-only">
                  Try drafting a post
                </label>
                <textarea
                  id="landing-try-editor"
                  rows={4}
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  className="block w-full resize-none bg-transparent text-sm leading-relaxed text-[var(--fg)] outline-none"
                />

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3.5">
                  <span className="font-mono text-[11px] tabular-nums text-[var(--fg-muted)]">
                    {charCount} / {MAX_POST_LENGTH} weighted chars
                  </span>
                  <Link
                    href={user ? "/dashboard" : "/register"}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90"
                  >
                    Open in Studio
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Workflow Breakdown */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-baseline justify-between border-b border-[var(--border)] pb-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
            System Architecture
          </h2>
          <span className="font-mono text-xs text-[var(--fg-subtle)]">
            Three clean layers
          </span>
        </div>

        <div className="grid gap-px overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--border)] md:grid-cols-3">
          <div className="bg-[var(--surface)] p-6">
            <p className="font-mono text-xs text-[var(--fg-subtle)]">01 / AUTHENTICATE</p>
            <h3 className="mt-3 text-base font-semibold tracking-tight">
              Application Identity
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
              Sign in with email &amp; password, Google OAuth, or GitHub OAuth. Sessions
              use HTTP-only cookies backed by hashed tokens in SQLite.
            </p>
          </div>

          <div className="bg-[var(--surface)] p-6">
            <p className="font-mono text-xs text-[var(--fg-subtle)]">02 / CONNECT X</p>
            <h3 className="mt-3 text-base font-semibold tracking-tight">
              Independent X PKCE Link
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
              Authorize your X account separately after signing in. Tokens stay isolated
              per user on the server and refresh automatically when needed.
            </p>
          </div>

          <div className="bg-[var(--surface)] p-6">
            <p className="font-mono text-xs text-[var(--fg-subtle)]">03 / SHIP</p>
            <h3 className="mt-3 text-base font-semibold tracking-tight">
              AI Brief &amp; Direct Publish
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
              Generate tailored post variations from a topic brief, edit with live X
              previewing, publish directly via X API v2, and inspect full logs.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[var(--fg-subtle)] sm:px-6">
          <div className="flex items-center gap-2 font-mono">
            <PostXMark size={14} />
            <span>PostX</span>
          </div>

          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-[var(--fg)]">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-[var(--fg)]">
              Create account
            </Link>
            <Link href="/dashboard" className="hover:text-[var(--fg)]">
              Studio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

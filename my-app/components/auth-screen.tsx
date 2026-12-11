"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { GithubIcon, GoogleIcon, PostXMark } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-provider";
import { API_URL, apiFetch, type User } from "@/lib/api";

interface AuthScreenProps {
  mode: "login" | "register";
}

export function AuthScreen({ mode }: AuthScreenProps) {
  const isRegister = mode === "register";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: sessionLoading, refreshSession } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [oauthRedirecting, setOauthRedirecting] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState("");

  const nextParam = searchParams.get("next");
  const safeNext =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const queryError = searchParams.get("error") || "";
  const displayedError = error || queryError;

  useEffect(() => {
    if (!sessionLoading && user) {
      router.replace(safeNext);
    }
  }, [sessionLoading, user, router, safeNext]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (isRegister && trimmedName.length < 2) {
      setError("Enter your name (at least 2 characters).");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch<{ user: User }>(isRegister ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: JSON.stringify(
          isRegister
            ? { name: trimmedName, email: trimmedEmail, password }
            : { email: trimmedEmail, password }
        ),
      });

      await refreshSession();
      router.push(safeNext);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
      setSubmitting(false);
    }
  };

  const googleUrl = `${API_URL}/auth/google?next=${encodeURIComponent(safeNext)}`;
  const githubUrl = `${API_URL}/auth/github?next=${encodeURIComponent(safeNext)}`;

  return (
    <div className="grid min-h-screen bg-[var(--bg)] text-[var(--fg)] lg:grid-cols-12">
      {/* Left Architectural Panel */}
      <aside className="relative hidden flex-col justify-between border-r border-[var(--border)] bg-[#09090b] p-12 text-[#fafafa] lg:col-span-5 lg:flex">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-sm font-semibold">
            <PostXMark size={18} />
            <span>PostX</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
            Studio Access
          </span>
        </div>

        <div className="my-auto max-w-md space-y-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
            Monochrome Publishing Engine
          </p>
          <h1 className="font-serif text-5xl leading-[1.04] tracking-tight text-white">
            Draft with clarity.{" "}
            <span className="italic text-zinc-400">Publish without friction.</span>
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Your PostX workspace keeps your account identity and your X publishing
            tokens strictly separated, encrypted on the server, and ready whenever you are.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-zinc-800 pt-6 font-mono text-[11px] text-zinc-400">
          <div>
            <p className="text-white">01</p>
            <p className="mt-1">App Session</p>
          </div>
          <div>
            <p className="text-white">02</p>
            <p className="mt-1">X PKCE Link</p>
          </div>
          <div>
            <p className="text-white">03</p>
            <p className="mt-1">AI &amp; Publish</p>
          </div>
        </div>
      </aside>

      {/* Right Auth Form */}
      <div className="flex flex-col justify-between px-5 py-6 sm:px-10 lg:col-span-7">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold lg:invisible"
          >
            <PostXMark size={18} />
            <span>PostX</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href={isRegister ? "/login" : "/register"}
              className="text-xs text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
            >
              {isRegister ? "Already have an account?" : "Need an account?"}{" "}
              <span className="font-medium text-[var(--fg)] underline underline-offset-4">
                {isRegister ? "Sign in" : "Create one"}
              </span>
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-[390px] py-10">
          <div className="mb-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
              {isRegister ? "New Workspace" : "Welcome Back"}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              {isRegister ? "Create your PostX account" : "Sign in to PostX"}
            </h2>
          </div>

          {displayedError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-red-700 dark:text-red-300"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{displayedError}</span>
            </div>
          )}

          {/* OAuth Providers */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={googleUrl}
              onClick={() => setOauthRedirecting("google")}
              aria-disabled={Boolean(oauthRedirecting)}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)] ${
                oauthRedirecting === "google" ? "pointer-events-none opacity-70" : ""
              }`}
            >
              {oauthRedirecting === "google" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <GoogleIcon size={15} />
              )}
              {oauthRedirecting === "google" ? "Redirecting..." : "Continue with Google"}
            </a>

            <a
              href={githubUrl}
              onClick={() => setOauthRedirecting("github")}
              aria-disabled={Boolean(oauthRedirecting)}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)] ${
                oauthRedirecting === "github" ? "pointer-events-none opacity-70" : ""
              }`}
            >
              {oauthRedirecting === "github" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <GithubIcon size={15} />
              )}
              {oauthRedirecting === "github" ? "Redirecting..." : "Continue with GitHub"}
            </a>
          </div>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[var(--border)]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
              or with email
            </span>
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Full name
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--fg)] outline-none transition-colors placeholder:text-[var(--fg-subtle)] focus:border-[var(--border-strong)]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
              >
                Email address
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--fg)] outline-none transition-colors placeholder:text-[var(--fg-subtle)] focus:border-[var(--border-strong)]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Password
                </label>
                {isRegister && (
                  <span className="font-mono text-[10px] text-[var(--fg-subtle)]">
                    Min 8 chars
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] pl-3 pr-10 text-sm text-[var(--fg)] outline-none transition-colors placeholder:text-[var(--fg-subtle)] focus:border-[var(--border-strong)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)] hover:text-[var(--fg)]"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  {isRegister ? "Creating account..." : "Signing in..."}
                </>
              ) : (
                <>
                  {isRegister ? "Create account" : "Sign in"}
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center font-mono text-[11px] text-[var(--fg-subtle)]">
          HTTP-only cookie sessions · Independent X OAuth 2.0 PKCE
        </p>
      </div>
    </div>
  );
}

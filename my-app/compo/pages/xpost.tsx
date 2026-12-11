'use client'
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  ExternalLink,
  X as CloseIcon,
} from "lucide-react";

/* ---------- config ---------- */

// Vite: set VITE_API_URL in .env. Falls back to local dev server.
const API_URL: string =
  (import.meta as any).env?.VITE_API_URL ?? "http://localhost:5000";

const MAX_LENGTH = 280;
const WARN_AT = 20; // remaining characters when the counter turns amber
const DRAFT_KEY = "x-post-draft";
const URL_LENGTH = 23; // X counts every link as 23 characters

/* ---------- helpers ---------- */

/** Approximates how X counts characters: links are always 23, rest by code point. */
function weightedLength(text: string): number {
  const urlRegex = /https?:\/\/\S+/g;
  const withoutUrls = text.replace(urlRegex, "");
  const urlCount = (text.match(urlRegex) ?? []).length;
  return Array.from(withoutUrls).length + urlCount * URL_LENGTH;
}

function readDraft(): string {
  try {
    return localStorage.getItem(DRAFT_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveDraft(value: string) {
  try {
    if (value) localStorage.setItem(DRAFT_KEY, value);
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage unavailable: drafts just won't persist */
  }
}

/** The X logo. lucide's `X` is a close icon, so this is drawn by hand. */
function XLogo({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/** Circular progress counter, like the one in X's own composer. */
function CharCounter({ used }: { used: number }) {
  const remaining = MAX_LENGTH - used;
  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(used / MAX_LENGTH, 1);

  const tone =
    remaining < 0
      ? "text-red-500"
      : remaining <= WARN_AT
      ? "text-amber-500"
      : "text-sky-500";

  return (
    <div
      className="flex items-center gap-2"
      role="status"
      aria-label={
        remaining >= 0
          ? `${remaining} characters remaining`
          : `${-remaining} characters over the limit`
      }
    >
      {remaining <= WARN_AT && (
        <span
          className={`text-xs tabular-nums ${
            remaining < 0 ? "text-red-500" : "text-neutral-500"
          }`}
        >
          {remaining}
        </span>
      )}
      <svg width="26" height="26" viewBox="0 0 26 26" className="-rotate-90">
        <circle
          cx="13"
          cy="13"
          r={radius}
          fill="none"
          strokeWidth="2.5"
          className="stroke-neutral-200 dark:stroke-neutral-700"
        />
        <circle
          cx="13"
          cy="13"
          r={radius}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className={`${tone} transition-[stroke-dashoffset] duration-150`}
          stroke="currentColor"
        />
      </svg>
    </div>
  );
}

/* ---------- page ---------- */

export default function CreatePost() {
  const [content, setContent] = useState<string>(readDraft);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [postId, setPostId] = useState("");
  const [published, setPublished] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const reduceMotion = useReducedMotion();

  const used = useMemo(() => weightedLength(content), [content]);
  const isEmpty = content.trim().length === 0;
  const isOver = used > MAX_LENGTH;
  const canPublish = !loading && !isEmpty && !isOver;

  // Persist draft so a refresh or a failed publish never loses the text.
  useEffect(() => {
    saveDraft(content);
  }, [content]);

  // Grow the textarea with its content.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 180)}px`;
  }, [content]);

  const publishPost = async () => {
    if (!canPublish) return;

    setLoading(true);
    setError("");
    setPublished(false);
    setPostId("");

    try {
      const response = await fetch(`${API_URL}/auth/x/post`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content.trim() }),
      });

      // The server may return HTML or nothing on a crash; don't let that throw.
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            data?.message ||
              "Your X account isn't connected or the session expired. Reconnect it and try again."
          );
        }
        if (response.status === 429) {
          throw new Error("You're posting too fast. Wait a moment and try again.");
        }
        throw new Error(data?.message || "Couldn't publish the post. Try again.");
      }

      setPostId(data?.data?.id ?? "");
      setPublished(true);
      setContent("");
      saveDraft("");
    } catch (err) {
      const message =
        err instanceof TypeError
          ? "Can't reach the server. Check your connection and that the API is running."
          : err instanceof Error
          ? err.message
          : "Something went wrong.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      publishPost();
    }
  };

  const clearDraft = () => {
    setContent("");
    setError("");
    textareaRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <div className="mx-auto max-w-2xl px-5 py-8 sm:py-14">
        {/* Top bar */}
        <header className="mb-10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-neutral-500 transition hover:bg-neutral-200/60 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 dark:focus-visible:ring-neutral-100"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
              <XLogo size={13} />
            </span>
            X Automation
          </div>
        </header>

        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Create a post
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
            Write it here and publish straight to your connected X account.
          </p>
        </div>

        {/* Composer */}
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors dark:bg-neutral-900 ${
            isOver
              ? "border-red-300 dark:border-red-500/50"
              : "border-neutral-200 focus-within:border-neutral-400 dark:border-neutral-800 dark:focus-within:border-neutral-600"
          }`}
        >
          <div className="flex gap-4 p-5 sm:p-6">
            <span
              className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
              aria-hidden="true"
            >
              <XLogo size={17} />
            </span>

            <div className="min-w-0 flex-1">
              <label htmlFor="post-content" className="sr-only">
                Post text
              </label>
              <textarea
                id="post-content"
                ref={textareaRef}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (error) setError("");
                  if (published) setPublished(false);
                }}
                onKeyDown={handleKeyDown}
                placeholder="What's happening?"
                rows={5}
                aria-invalid={isOver}
                aria-describedby="post-hint"
                className="block w-full resize-none bg-transparent text-lg leading-relaxed outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-4 border-t border-neutral-100 bg-neutral-50/70 px-5 py-3.5 dark:border-neutral-800 dark:bg-neutral-900/60 sm:px-6">
            <p
              id="post-hint"
              className="hidden text-xs text-neutral-500 dark:text-neutral-400 sm:block"
            >
              Posts publish immediately. Press{" "}
              <kbd className="rounded border border-neutral-300 bg-white px-1 py-0.5 font-sans text-[11px] dark:border-neutral-700 dark:bg-neutral-800">
                Ctrl
              </kbd>{" "}
              +{" "}
              <kbd className="rounded border border-neutral-300 bg-white px-1 py-0.5 font-sans text-[11px] dark:border-neutral-700 dark:bg-neutral-800">
                Enter
              </kbd>{" "}
              to send.
            </p>

            <div className="ml-auto flex items-center gap-3">
              {content.length > 0 && (
                <button
                  type="button"
                  onClick={clearDraft}
                  disabled={loading}
                  className="rounded-md px-2 py-1 text-xs text-neutral-500 transition hover:text-neutral-900 disabled:opacity-40 dark:hover:text-neutral-100"
                >
                  Clear
                </button>
              )}

              <CharCounter used={used} />

              <button
                type="button"
                onClick={publishPost}
                disabled={!canPublish}
                className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Publishing
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    Publish
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.section>

        {/* Status messages */}
        <div aria-live="polite" className="mt-5 space-y-3">
          <AnimatePresence mode="popLayout">
            {error && (
              <motion.div
                key="error"
                role="alert"
                initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10"
              >
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-red-500"
                />
                <p className="flex-1 text-sm text-red-800 dark:text-red-300">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => setError("")}
                  aria-label="Dismiss error"
                  className="text-red-400 transition hover:text-red-700"
                >
                  <CloseIcon size={16} />
                </button>
              </motion.div>
            )}

            {published && (
              <motion.div
                key="success"
                initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-500/30 dark:bg-green-500/10"
              >
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-green-600"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-900 dark:text-green-300">
                    Post published
                  </p>
                  {postId && (
                    <a
                      href={`https://x.com/i/web/status/${postId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs text-green-800 underline underline-offset-2 dark:text-green-400"
                    >
                      View on X
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPublished(false)}
                  aria-label="Dismiss message"
                  className="text-green-500 transition hover:text-green-800"
                >
                  <CloseIcon size={16} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

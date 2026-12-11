"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Loader2,
  Send,
  Sparkles,
  X as CloseIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { XLogo } from "@/components/icons";
import {
  apiFetch,
  type AiDraft,
  type AiGenerateResponse,
  type PostRecord,
} from "@/lib/api";
import {
  MAX_POST_LENGTH,
  WARN_REMAINING,
  readDraft,
  saveDraft,
  weightedLength,
} from "@/lib/x-text";

const TONES = [
  { id: "sharp", label: "Sharp" },
  { id: "technical", label: "Technical" },
  { id: "conversational", label: "Conversational" },
  { id: "announcement", label: "Announcement" },
  { id: "contrarian", label: "Contrarian" },
] as const;

const FORMATS = [
  { id: "single", label: "Single Post" },
  { id: "hook", label: "Opening Hook" },
  { id: "insight", label: "Key Insight" },
  { id: "takeaway", label: "Takeaway" },
] as const;

function CharCounter({ used }: { used: number }) {
  const remaining = MAX_POST_LENGTH - used;
  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(used / MAX_POST_LENGTH, 1);

  const strokeClass =
    remaining < 0
      ? "text-red-500"
      : remaining <= WARN_REMAINING
      ? "text-amber-500"
      : "text-[var(--fg)]";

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
      <span
        className={`font-mono text-xs tabular-nums ${
          remaining < 0
            ? "font-semibold text-red-500"
            : remaining <= WARN_REMAINING
            ? "text-amber-500"
            : "text-[var(--fg-muted)]"
        }`}
      >
        {used}/{MAX_POST_LENGTH}
      </span>
      <svg width="24" height="24" viewBox="0 0 24 24" className="-rotate-90">
        <circle
          cx="12"
          cy="12"
          r={radius}
          fill="none"
          strokeWidth="2"
          className="stroke-[var(--border)]"
        />
        <circle
          cx="12"
          cy="12"
          r={radius}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className={`${strokeClass} transition-[stroke-dashoffset] duration-150`}
          stroke="currentColor"
        />
      </svg>
    </div>
  );
}

function FormattedPreviewText({ text }: { text: string }) {
  if (!text.trim()) {
    return (
      <span className="text-[var(--fg-subtle)]">
        Your drafted post will render here in real time as you type or pick an AI variation.
      </span>
    );
  }

  const tokens = text.split(/(https?:\/\/\S+|[@#][\w_]+)/g);
  return (
    <>
      {tokens.map((token, idx) => {
        if (/^(https?:\/\/\S+|[@#][\w_]+)$/.test(token)) {
          return (
            <span
              key={idx}
              className="underline decoration-[var(--fg-subtle)] underline-offset-2"
            >
              {token}
            </span>
          );
        }
        return <span key={idx}>{token}</span>;
      })}
    </>
  );
}

export function StudioComposer() {
  const { user, xAccount, refreshSession } = useAuth();
  const searchParams = useSearchParams();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Composer state
  const [content, setContent] = useState(() => readDraft(user?.id));
  const [publishing, setPublishing] = useState(false);
  const [connectingX, setConnectingX] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [dismissedQueryError, setDismissedQueryError] = useState(false);
  const [dismissedConnectedBanner, setDismissedConnectedBanner] = useState(false);
  const [publishedPostId, setPublishedPostId] = useState("");
  const [publishedSuccess, setPublishedSuccess] = useState(false);

  // AI generator state
  const [aiOpen, setAiOpen] = useState(true);
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState<string>("sharp");
  const [format, setFormat] = useState<string>("single");
  const [context, setContext] = useState("");
  const [includeHashtags, setIncludeHashtags] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiMeta, setAiMeta] = useState<{ provider: string; model: string } | null>(null);
  const [drafts, setDrafts] = useState<AiDraft[]>([]);
  const [lastAiPrompt, setLastAiPrompt] = useState("");

  // Recent history
  const [recentPosts, setRecentPosts] = useState<PostRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      saveDraft(content, user.id);
    }
  }, [content, user]);

  // Grow textarea with content
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 168)}px`;
  }, [content]);

  const xStatus = searchParams.get("x");
  const xQueryError = dismissedQueryError ? "" : searchParams.get("x_error") || "";
  const showXConnectedBanner = xStatus === "connected" && !dismissedConnectedBanner;
  const displayedPublishError = publishError || xQueryError;

  useEffect(() => {
    if (xStatus === "connected") {
      void refreshSession();
    }
  }, [xStatus, refreshSession]);

  const loadRecentPosts = useCallback(async () => {
    try {
      const data = await apiFetch<{ posts: PostRecord[] }>("/api/x/posts?limit=5");
      setRecentPosts(data.posts || []);
    } catch {
      // Keep quiet on initial load if offline; publish action reports connectivity.
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiFetch<{ posts: PostRecord[] }>("/api/x/posts?limit=5");
        if (active) setRecentPosts(data.posts || []);
      } catch {
        // Keep quiet on initial load if offline; publish action reports connectivity.
      } finally {
        if (active) setHistoryLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const used = useMemo(() => weightedLength(content), [content]);
  const isEmpty = content.trim().length === 0;
  const isOver = used > MAX_POST_LENGTH;
  const canPublish = Boolean(xAccount) && !publishing && !isEmpty && !isOver;

  const handleGenerate = async () => {
    setGenerating(true);
    setAiError("");

    try {
      const result = await apiFetch<AiGenerateResponse>("/api/x/ai/generate", {
        method: "POST",
        body: JSON.stringify({
          topic,
          tone,
          format,
          context,
          includeHashtags,
        }),
      });

      setDrafts(result.drafts || []);
      setAiMeta({ provider: result.provider, model: result.model });
      setLastAiPrompt(topic.trim());
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Failed to generate drafts.");
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!canPublish) return;

    setPublishing(true);
    setPublishError("");
    setPublishedSuccess(false);
    setPublishedPostId("");

    try {
      const data = await apiFetch<{
        success: boolean;
        post?: { id?: string };
      }>("/api/x/post", {
        method: "POST",
        body: JSON.stringify({
          text: content.trim(),
          aiPrompt: lastAiPrompt || undefined,
        }),
      });

      setPublishedPostId(data.post?.id || "");
      setPublishedSuccess(true);
      setContent("");
      setLastAiPrompt("");
      if (user) saveDraft("", user.id);
      await loadRecentPosts();
    } catch (err) {
      setPublishError(
        err instanceof Error ? err.message : "Could not publish post to X."
      );
      await loadRecentPosts();
    } finally {
      setPublishing(false);
    }
  };

  const handleConnectX = async () => {
    setConnectingX(true);
    setPublishError("");
    try {
      const data = await apiFetch<{ authUrl: string }>(
        `/auth/x?next=${encodeURIComponent("/dashboard")}`
      );
      window.location.href = data.authUrl;
    } catch (err) {
      setPublishError(
        err instanceof Error ? err.message : "Could not start X authorization."
      );
      setConnectingX(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handlePublish();
    }
  };

  const handleReusePost = (text: string) => {
    setContent(text);
    setPublishedSuccess(false);
    setPublishError("");
    textareaRef.current?.focus();
  };

  const handleCopy = async (id: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Studio Title Strip */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
            Workspace · AI Compose & Publish
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            Publishing Studio
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAiOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              aiOpen
                ? "border-[var(--border-strong)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--border-strong)]"
            }`}
          >
            <Sparkles size={13} />
            {aiOpen ? "Hide AI Brief" : "AI Drafts"}
          </button>

          {!xAccount && (
            <button
              type="button"
              onClick={handleConnectX}
              disabled={connectingX}
              className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-subtle)] disabled:opacity-60"
            >
              {connectingX ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <XLogo size={12} />
              )}
              Connect X
            </button>
          )}
        </div>
      </div>

      {/* Main Split Frame */}
      {showXConnectedBanner && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>
              X account connected{xAccount ? ` as @${xAccount.username}` : ""}. You can now publish directly.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedConnectedBanner(true)}
            aria-label="Dismiss connected notice"
            className="opacity-70 hover:opacity-100"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      )}

      <div className="grid overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] lg:grid-cols-12">
        {/* Left Pane: AI Brief + Composer */}
        <div className="flex flex-col border-b border-[var(--border)] lg:col-span-7 lg:border-b-0 lg:border-r">
          {aiOpen && (
            <section
              aria-label="AI Post Generator"
              className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/70 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-[var(--fg)]" />
                  <h2 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[var(--fg)]">
                    AI Draft Brief
                  </h2>
                </div>
                {aiMeta && (
                  <span className="font-mono text-[11px] text-[var(--fg-subtle)]">
                    {aiMeta.provider} · {aiMeta.model}
                  </span>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleGenerate();
                }}
                className="mt-4 space-y-3.5"
              >
                <div>
                  <label
                    htmlFor="ai-topic"
                    className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
                  >
                    Topic or idea
                  </label>
                  <input
                    id="ai-topic"
                    type="text"
                    value={topic}
                    onChange={(e) => {
                      setTopic(e.target.value);
                      if (aiError) setAiError("");
                    }}
                    placeholder="e.g. Why shipping small increments beats long planning cycles"
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--fg)] outline-none transition-colors placeholder:text-[var(--fg-subtle)] focus:border-[var(--border-strong)]"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]">
                      Tone
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {TONES.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTone(item.id)}
                          className={`rounded-sm border px-2 py-1 text-xs transition-colors ${
                            tone === item.id
                              ? "border-[var(--border-strong)] bg-[var(--accent)] font-medium text-[var(--accent-fg)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ai-format"
                      className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
                    >
                      Format
                    </label>
                    <select
                      id="ai-format"
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--fg)] outline-none focus:border-[var(--border-strong)]"
                    >
                      {FORMATS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ai-context"
                    className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
                  >
                    Optional context or CTA
                  </label>
                  <input
                    id="ai-context"
                    type="text"
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="Target audience, product detail, or link to mention"
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--fg)] outline-none transition-colors placeholder:text-[var(--fg-subtle)] focus:border-[var(--border-strong)]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--fg-muted)]">
                    <input
                      type="checkbox"
                      checked={includeHashtags}
                      onChange={(e) => setIncludeHashtags(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-[var(--border)] accent-[var(--fg)]"
                    />
                    Allow 1–2 hashtags
                  </label>

                  <button
                    type="submit"
                    disabled={generating || topic.trim().length < 3}
                    className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {generating ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={13} />
                        Generate 3 drafts
                      </>
                    )}
                  </button>
                </div>

                {aiError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-md border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300"
                  >
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}

                {drafts.length > 0 && (
                  <div className="mt-3 divide-y divide-[var(--border)] overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)]">
                    {drafts.map((draft, index) => (
                      <div key={index} className="p-3.5">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">
                            0{index + 1} · {draft.angle}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-[var(--fg-subtle)]">
                              {weightedLength(draft.text)} chars
                            </span>
                            <button
                              type="button"
                              onClick={() => handleReusePost(draft.text)}
                              className="rounded-sm border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]"
                            >
                              Use draft
                            </button>
                          </div>
                        </div>
                        <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--fg)]">
                          {draft.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </section>
          )}

          {/* Main Composer */}
          <section aria-label="Post Editor" className="flex flex-1 flex-col p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <label
                htmlFor="studio-post-editor"
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]"
              >
                Post Copy
              </label>
              {content.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setContent("");
                    setLastAiPrompt("");
                    setPublishError("");
                    setPublishedSuccess(false);
                    textareaRef.current?.focus();
                  }}
                  disabled={publishing}
                  className="font-mono text-[11px] text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] disabled:opacity-40"
                >
                  Clear
                </button>
              )}
            </div>

            <textarea
              id="studio-post-editor"
              ref={textareaRef}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (publishError) setPublishError("");
                if (publishedSuccess) setPublishedSuccess(false);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Write your post, or generate drafts above and refine here..."
              rows={6}
              aria-invalid={isOver}
              className="block w-full flex-1 resize-none bg-transparent text-base leading-relaxed text-[var(--fg)] outline-none placeholder:text-[var(--fg-subtle)]"
            />

            {!xAccount && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs">
                <span className="text-[var(--fg-muted)]">
                  Connect your X account to publish directly from this editor.
                </span>
                <Link
                  href="/connections"
                  className="font-medium text-[var(--fg)] underline underline-offset-4 hover:opacity-80"
                >
                  Connect X account
                </Link>
              </div>
            )}

            {/* Status Alerts */}
            {(displayedPublishError || publishedSuccess) && (
              <div aria-live="polite" className="mt-4 space-y-2.5">
                {displayedPublishError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
                  >
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                    <span className="flex-1">{displayedPublishError}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPublishError("");
                        setDismissedQueryError(true);
                      }}
                      aria-label="Dismiss error"
                      className="opacity-70 hover:opacity-100"
                    >
                      <CloseIcon size={14} />
                    </button>
                  </div>
                )}

                {publishedSuccess && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                  >
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium">Published to X</p>
                      {publishedPostId && (
                        <a
                          href={`https://x.com/i/web/status/${publishedPostId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 underline underline-offset-2"
                        >
                          View live post on X
                          <ArrowUpRight size={12} />
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPublishedSuccess(false)}
                      aria-label="Dismiss notice"
                      className="opacity-70 hover:opacity-100"
                    >
                      <CloseIcon size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Editor Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
              <p className="hidden font-mono text-[11px] text-[var(--fg-subtle)] sm:block">
                Ctrl / ⌘ + Enter to publish
              </p>

              <div className="ml-auto flex items-center gap-4">
                <CharCounter used={used} />

                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={!canPublish}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {publishing ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Send size={13} />
                      Publish to X
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Right Pane: Live X Preview & Recent Transmissions */}
        <div className="flex flex-col bg-[var(--surface-subtle)]/35 lg:col-span-5">
          {/* Live Preview */}
          <section aria-label="Post Preview" className="border-b border-[var(--border)] p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
                Live Preview
              </h2>
              <span className="font-mono text-[11px] text-[var(--fg-subtle)]">
                {xAccount ? `@${xAccount.username}` : "Unlinked preview"}
              </span>
            </div>

            <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-start gap-3">
                {xAccount?.profile_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={xAccount.profile_image_url}
                    alt={xAccount.name}
                    className="h-9 w-9 shrink-0 rounded-full border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--fg)] text-[var(--bg)]">
                    <XLogo size={15} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-1.5 text-sm">
                    <span className="truncate font-semibold text-[var(--fg)]">
                      {xAccount?.name || user?.name || "Your Name"}
                    </span>
                    <span className="truncate font-mono text-xs text-[var(--fg-subtle)]">
                      @{xAccount?.username || "handle"} · Just now
                    </span>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--fg)]">
                    <FormattedPreviewText text={content} />
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-[var(--border)] pt-3">
                <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <div
                    className={`h-full transition-all duration-150 ${
                      isOver ? "bg-red-500" : "bg-[var(--fg)]"
                    }`}
                    style={{
                      width: `${Math.min((used / MAX_POST_LENGTH) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Recent Activity */}
          <section aria-label="Recent Posts" className="flex-1 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
                Recent Transmissions
              </h2>
              <Link
                href="/history"
                className="font-mono text-[11px] text-[var(--fg-muted)] underline-offset-4 hover:text-[var(--fg)] hover:underline"
              >
                View all
              </Link>
            </div>

            {historyLoading ? (
              <div className="space-y-2.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-16 animate-pulse rounded-md border border-[var(--border)] bg-[var(--surface)]"
                  />
                ))}
              </div>
            ) : recentPosts.length === 0 ? (
              <div className="rounded-md border border-dashed border-[var(--border)] bg-[var(--surface)] p-5 text-center">
                <p className="text-xs font-medium text-[var(--fg)]">No posts published yet</p>
                <p className="mt-1 text-xs text-[var(--fg-subtle)]">
                  Your published and failed post attempts will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)]">
                {recentPosts.map((post) => (
                  <li key={post.id} className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            post.status === "published" ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        />
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
                          {post.status}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--fg-subtle)]">
                          {new Date(post.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleReusePost(post.content)}
                          className="font-mono text-[10px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                        >
                          Reuse
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(post.id, post.content)}
                          aria-label="Copy post text"
                          className="text-[var(--fg-muted)] hover:text-[var(--fg)]"
                        >
                          {copiedId === post.id ? (
                            <CheckCircle2 size={12} className="text-emerald-500" />
                          ) : (
                            <Copy size={12} />
                          )}
                        </button>
                        {post.x_post_id && (
                          <a
                            href={`https://x.com/i/web/status/${post.x_post_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Open on X"
                            className="text-[var(--fg-muted)] hover:text-[var(--fg)]"
                          >
                            <ArrowUpRight size={13} />
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--fg)]">
                      {post.content}
                    </p>
                    {post.status === "failed" && post.error_message && (
                      <p className="mt-1 font-mono text-[10px] text-red-600 dark:text-red-400">
                        {post.error_message}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

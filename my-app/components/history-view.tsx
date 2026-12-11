"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CheckCircle2, Copy, Search, Send } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { apiFetch, type PostRecord } from "@/lib/api";
import { saveDraft } from "@/lib/x-text";

type StatusFilter = "all" | "published" | "failed";

export function HistoryView() {
  const { user } = useAuth();
  const router = useRouter();

  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await apiFetch<{ posts: PostRecord[] }>("/api/x/posts?limit=100");
        if (mounted) setPosts(data.posts || []);
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load post history.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.content.toLowerCase().includes(q) ||
        (item.x_username && item.x_username.toLowerCase().includes(q)) ||
        (item.ai_prompt && item.ai_prompt.toLowerCase().includes(q))
      );
    });
  }, [posts, filter, query]);

  const handleEditInStudio = (text: string) => {
    if (user) {
      saveDraft(text, user.id);
    }
    router.push("/dashboard");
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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
            Audit Trail · Per-User Log
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Publishing History
          </h1>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90"
        >
          <Send size={13} />
          New Post
        </Link>
      </div>

      {/* Controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5">
          {(["all", "published", "failed"] as StatusFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-sm px-3 py-1 font-mono text-xs capitalize transition-colors ${
                filter === tab
                  ? "bg-[var(--accent)] font-medium text-[var(--accent-fg)]"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts or @handle..."
            className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 text-xs text-[var(--fg)] outline-none placeholder:text-[var(--fg-subtle)] focus:border-[var(--border-strong)]"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-md border border-[var(--border)] bg-[var(--surface)]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
          <p className="text-sm font-medium text-[var(--fg)]">
            {posts.length === 0 ? "No transmissions recorded yet" : "No matching posts"}
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            {posts.length === 0
              ? "Draft and publish your first post from the Studio."
              : "Try clearing your search or status filter."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border)] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          {filtered.map((post) => (
            <article key={post.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 uppercase tracking-wider ${
                      post.status === "published"
                        ? "border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                        : "border-red-500/40 text-red-700 dark:text-red-300"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        post.status === "published" ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    {post.status}
                  </span>
                  {post.x_username && (
                    <span className="text-[var(--fg-muted)]">@{post.x_username}</span>
                  )}
                  <span className="text-[var(--fg-subtle)]">
                    {new Date(post.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => handleEditInStudio(post.content)}
                    className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  >
                    Open in Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(post.id, post.content)}
                    className="inline-flex items-center gap-1 text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  >
                    {copiedId === post.id ? (
                      <>
                        <CheckCircle2 size={12} className="text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        Copy
                      </>
                    )}
                  </button>
                  {post.x_post_id && (
                    <a
                      href={`https://x.com/i/web/status/${post.x_post_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--fg)] underline underline-offset-4 hover:opacity-80"
                    >
                      View on X
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--fg)]">
                {post.content}
              </p>

              {post.ai_prompt && (
                <p className="mt-2.5 font-mono text-[11px] text-[var(--fg-subtle)]">
                  Prompt: {post.ai_prompt}
                </p>
              )}

              {post.status === "failed" && post.error_message && (
                <p className="mt-2.5 font-mono text-xs text-red-600 dark:text-red-400">
                  Error: {post.error_message}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

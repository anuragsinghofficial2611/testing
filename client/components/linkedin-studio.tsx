"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Send, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";

type Draft = { angle: string; text: string };

export function LinkedInStudio() {
  const [connected, setConnected] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [topic, setTopic] = useState("");
  const [context, setContext] = useState("");
  const [tone, setTone] = useState("professional");
  const [format, setFormat] = useState("standard");
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");

  useEffect(() => {
    apiFetch<{ connected: boolean; user: { name: string } | null }>("/api/linkedin/status")
      .then((result) => { setConnected(result.connected); setAccountName(result.user?.name || ""); })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load LinkedIn status."));
  }, []);

  const generate = async (event: FormEvent) => {
    event.preventDefault(); setLoading(true); setError(""); setNotice("");
    try {
      const result = await apiFetch<{ drafts: Draft[] }>("/api/linkedin/ai/generate", {
        method: "POST",
        body: JSON.stringify({ topic, context, tone, format, includeHashtags }),
      });
      setDrafts(result.drafts || []); setLastPrompt(topic);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate LinkedIn drafts.");
    } finally { setLoading(false); }
  };

  const publish = async () => {
    if (!content.trim() || !connected) return;
    setPublishing(true); setError(""); setNotice("");
    try {
      await apiFetch("/api/linkedin/post", {
        method: "POST",
        body: JSON.stringify({ text: content.trim(), aiPrompt: lastPrompt }),
      });
      setNotice("Your post was published to LinkedIn.");
      setContent("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish to LinkedIn.");
    } finally { setPublishing(false); }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-[var(--border)] pb-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">Multi-platform studio · LinkedIn</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">LinkedIn Publisher</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">Generate platform-native professional posts, edit the result, and publish to your personal LinkedIn profile.</p>
      </div>

      {error && <div role="alert" className="mb-5 flex gap-2 rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-600"><AlertCircle size={16} />{error}</div>}
      {notice && <div role="status" className="mb-5 flex gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-600"><CheckCircle2 size={16} />{notice}</div>}

      {!connected && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-[var(--border)] p-4 text-sm">
          <span className="text-[var(--fg-muted)]">Connect your LinkedIn profile before publishing.</span>
          <Link href="/connections" className="underline underline-offset-4">Open Connections</Link>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={generate} className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-2"><Sparkles size={16} /><h2 className="font-semibold">AI post brief</h2></div>
          <label className="block text-xs text-[var(--fg-muted)]">What do you want to post about?
            <textarea required minLength={3} maxLength={800} value={topic} onChange={(e) => setTopic(e.target.value)} rows={4} className="mt-2 w-full rounded-md border border-[var(--border)] bg-transparent p-3 text-sm text-[var(--fg)]" placeholder="Share the idea, announcement, lesson, or insight..." />
          </label>
          <label className="block text-xs text-[var(--fg-muted)]">Additional context
            <textarea maxLength={2000} value={context} onChange={(e) => setContext(e.target.value)} rows={3} className="mt-2 w-full rounded-md border border-[var(--border)] bg-transparent p-3 text-sm text-[var(--fg)]" placeholder="Audience, facts, examples, key points..." />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-[var(--fg-muted)]">Tone
              <select value={tone} onChange={(e) => setTone(e.target.value)} className="mt-2 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] p-2 text-sm text-[var(--fg)]">
                <option value="professional">Professional</option><option value="conversational">Conversational</option><option value="thought_leadership">Thought leadership</option><option value="technical">Technical</option><option value="storytelling">Storytelling</option><option value="educational">Educational</option>
              </select>
            </label>
            <label className="text-xs text-[var(--fg-muted)]">Format
              <select value={format} onChange={(e) => setFormat(e.target.value)} className="mt-2 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] p-2 text-sm text-[var(--fg)]">
                <option value="standard">Standard post</option><option value="story">Personal story</option><option value="how_to">How-to</option><option value="opinion">Opinion</option><option value="announcement">Announcement</option><option value="lessons_learned">Lessons learned</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-[var(--fg-muted)]"><input type="checkbox" checked={includeHashtags} onChange={(e) => setIncludeHashtags(e.target.checked)} /> Include relevant hashtags</label>
          <button disabled={loading || topic.trim().length < 3} className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm text-[var(--accent-fg)] disabled:opacity-50">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} Generate LinkedIn drafts
          </button>
        </form>

        <section className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Post editor</h2><span className="text-xs text-[var(--fg-muted)]">{accountName || "LinkedIn profile"}</span></div>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} maxLength={3000} rows={13} className="w-full resize-y rounded-md border border-[var(--border)] bg-transparent p-3 text-sm leading-relaxed text-[var(--fg)]" placeholder="Choose an AI draft or write your LinkedIn post..." />
          <div className="flex items-center justify-between gap-3"><span className="font-mono text-xs text-[var(--fg-muted)]">{content.length}/3000</span>
            <button type="button" onClick={publish} disabled={!connected || publishing || !content.trim() || content.length > 3000} className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-sm text-[var(--accent-fg)] disabled:opacity-50">
              {publishing ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Publish to LinkedIn
            </button>
          </div>
          {drafts.length > 0 && <div className="space-y-3 border-t border-[var(--border)] pt-4">
            <h3 className="text-sm font-medium">Generated variations</h3>
            {drafts.map((draft, index) => <article key={index} className="rounded-md border border-[var(--border)] p-3">
              <div className="mb-2 flex items-center justify-between gap-2"><span className="text-xs font-medium">{draft.angle}</span><button type="button" onClick={() => setContent(draft.text)} className="text-xs underline underline-offset-4">Use draft</button></div>
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--fg-muted)]">{draft.text}</p>
            </article>)}
          </div>}
        </section>
      </div>
    </div>
  );
}

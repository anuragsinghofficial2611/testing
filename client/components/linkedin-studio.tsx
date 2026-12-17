"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import {
  AlertCircle, BarChart3, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight,
  Eye, FileImage, ImagePlus, Loader2, MessageCircle, RefreshCw, Send, Sparkles,
  ThumbsUp, TrendingUp, X as CloseIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type Draft = { angle: string; text: string };
type RemotePost = {
  id: string;
  commentary?: string;
  createdAt?: number;
  lifecycleState?: string;
  content?: { media?: { title?: string; id?: string }; article?: { title?: string; source?: string } };
};
type MetricSet = Record<string, number>;
type Tab = "create" | "posts" | "overview" | "monthly" | "post";

const number = (value: unknown) => Number(value || 0).toLocaleString("en-IN");
const metricLabels: Record<string, string> = {
  IMPRESSION: "Impressions", MEMBERS_REACHED: "Members reached", REACTION: "Reactions",
  COMMENT: "Comments", RESHARE: "Reshares",
};

function MetricCard({ label, value, icon: Icon }: { label: string; value: number | undefined; icon: typeof Eye }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]"><span>{label}</span><Icon size={15} /></div>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value === undefined ? "—" : number(value)}</p>
    </div>
  );
}

function PermissionNotice({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
      <p className="text-sm font-medium">Additional LinkedIn API access required</p>
      <p className="mt-1 text-sm leading-relaxed text-[var(--fg-muted)]">{message}</p>
      <p className="mt-2 text-xs text-[var(--fg-muted)]">In the LinkedIn Developer Portal, request Community Management API access and the relevant member read permissions, then reconnect LinkedIn.</p>
    </div>
  );
}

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
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");
  const [tab, setTab] = useState<Tab>("create");
  const [remotePosts, setRemotePosts] = useState<RemotePost[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState("");
  const [nextPostStart, setNextPostStart] = useState(0);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [overviewMetrics, setOverviewMetrics] = useState<MetricSet | null>(null);
  const [overviewError, setOverviewError] = useState("");
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [postId, setPostId] = useState("");
  const [postMetrics, setPostMetrics] = useState<MetricSet | null>(null);
  const [analyticsError, setAnalyticsError] = useState("");
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [monthly, setMonthly] = useState<Record<string, Array<{ count?: number; dateRange?: { start?: { day?: number } } }>> | null>(null);
  const [monthlyError, setMonthlyError] = useState("");
  const [monthlyLoading, setMonthlyLoading] = useState(false);

  useEffect(() => {
    apiFetch<{ connected: boolean; user: { name: string } | null }>("/api/linkedin/status")
      .then((result) => { setConnected(result.connected); setAccountName(result.user?.name || ""); })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load LinkedIn status."));
  }, []);

  useEffect(() => {
    if (!imagePreview) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const loadPosts = async (reset = true) => {
    setPostsLoading(true); setPostsError("");
    const start = reset ? 0 : nextPostStart;
    try {
      const result = await apiFetch<{ posts: RemotePost[]; paging?: { start?: number; count?: number; total?: number } }>(`/api/linkedin/posts/remote?count=50&start=${start}`);
      setRemotePosts((current) => reset ? result.posts || [] : [...current, ...(result.posts || [])]);
      const paging = result.paging;
      const next = (paging?.start ?? start) + (paging?.count ?? (result.posts || []).length);
      setNextPostStart(next);
      setHasMorePosts(typeof paging?.total === "number" ? next < paging.total : (result.posts || []).length === 50);
    } catch (err) { setPostsError(err instanceof Error ? err.message : "Could not load LinkedIn posts."); }
    finally { setPostsLoading(false); }
  };

  const loadOverview = async () => {
    setOverviewLoading(true); setOverviewError("");
    try {
      const result = await apiFetch<{ metrics: MetricSet }>("/api/linkedin/analytics/overview");
      setOverviewMetrics(result.metrics);
    } catch (err) { setOverviewError(err instanceof Error ? err.message : "Could not load account analytics."); }
    finally { setOverviewLoading(false); }
  };

  const loadMonthly = async () => {
    setMonthlyLoading(true); setMonthlyError("");
    try {
      const result = await apiFetch<{ series: Record<string, Array<{ count?: number; dateRange?: { start?: { day?: number } } }>> }>(`/api/linkedin/analytics/monthly?year=${year}&month=${month}`);
      setMonthly(result.series);
    } catch (err) { setMonthlyError(err instanceof Error ? err.message : "Could not load monthly analytics."); }
    finally { setMonthlyLoading(false); }
  };

  useEffect(() => {
    if (tab === "posts" && connected && remotePosts.length === 0 && !postsLoading && !postsError) void loadPosts();
    if (tab === "monthly" && connected && !monthly && !monthlyLoading && !monthlyError) void loadMonthly();
    if (tab === "overview" && connected && !overviewMetrics && !overviewLoading && !overviewError) void loadOverview();
  }, [tab, connected, month, year]);

  const generate = async (event: FormEvent) => {
    event.preventDefault(); setLoading(true); setError(""); setNotice("");
    try {
      const result = await apiFetch<{ drafts: Draft[] }>("/api/linkedin/ai/generate", {
        method: "POST", body: JSON.stringify({ topic, context, tone, format, includeHashtags }),
      });
      setDrafts(result.drafts || []); setLastPrompt(topic);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not generate LinkedIn drafts."); }
    finally { setLoading(false); }
  };

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/gif"].includes(file.type)) {
      setError("Choose a JPG, PNG, or GIF image."); event.target.value = ""; return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller."); event.target.value = ""; return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  };

  const publish = async () => {
    if (!content.trim() || !connected) return;
    setPublishing(true); setError(""); setNotice("");
    try {
      let imagePayload: { mimeType: string; data: string } | undefined;
      if (image) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read image."));
          reader.onerror = () => reject(new Error("Could not read image."));
          reader.readAsDataURL(image);
        });
        imagePayload = { mimeType: image.type, data: dataUrl.split(",")[1] };
      }
      await apiFetch("/api/linkedin/post", {
        method: "POST", body: JSON.stringify({ text: content.trim(), aiPrompt: lastPrompt, ...(imagePayload ? { image: imagePayload } : {}) }),
      });
      setNotice("Your post was published to LinkedIn.");
      setContent(""); setImage(null); setImagePreview("");
      if (imageInputRef.current) imageInputRef.current.value = "";
      setTab("posts"); void loadPosts();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not publish to LinkedIn."); }
    finally { setPublishing(false); }
  };

  const loadPostAnalytics = async (event: FormEvent) => {
    event.preventDefault(); setAnalyticsLoading(true); setAnalyticsError(""); setPostMetrics(null);
    try {
      const result = await apiFetch<{ metrics: MetricSet }>(`/api/linkedin/analytics/post?postId=${encodeURIComponent(postId.trim())}`);
      setPostMetrics(result.metrics);
    } catch (err) { setAnalyticsError(err instanceof Error ? err.message : "Could not load post analytics."); }
    finally { setAnalyticsLoading(false); }
  };

  const dailyData = useMemo(() => {
    if (!monthly) return [];
    return (monthly.IMPRESSION || []).map((item) => ({
      day: item.dateRange?.start?.day || 0,
      impressions: Number(item.count || 0),
    }));
  }, [monthly]);

  const changeMonth = (direction: number) => {
    const date = new Date(year, month - 1 + direction, 1);
    setYear(date.getFullYear()); setMonth(date.getMonth() + 1); setMonthly(null); setMonthlyError("");
  };

  const tabs: { id: Tab; label: string; icon: typeof Sparkles }[] = [
    { id: "create", label: "Create post", icon: Sparkles },
    { id: "posts", label: "Your posts", icon: FileImage },
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "monthly", label: "Monthly", icon: CalendarDays },
    { id: "post", label: "Post insights", icon: TrendingUp },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">Publishing workspace · LinkedIn</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">LinkedIn Studio</h1>
          <p className="mt-2 text-sm text-[var(--fg-muted)]">Create, publish and understand your professional content.</p>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-xs text-[var(--fg-muted)]">
          <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-[var(--fg-subtle)]"}`} />
          {connected ? accountName || "LinkedIn connected" : "Not connected"}
          {!connected && <Link href="/connections" className="ml-1 underline underline-offset-4">Connect</Link>}
        </div>
      </div>

      {error && <div role="alert" className="mb-5 flex gap-2 rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-600"><AlertCircle size={16} />{error}</div>}
      {notice && <div role="status" className="mb-5 flex gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-600"><CheckCircle2 size={16} />{notice}</div>}

      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-[var(--border)]" role="tablist" aria-label="LinkedIn workspace">
        {tabs.map((item) => {
          const Icon = item.icon;
          return <button key={item.id} role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-xs transition-colors ${tab === item.id ? "border-[var(--fg)] font-medium text-[var(--fg)]" : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}><Icon size={14} />{item.label}</button>;
        })}
      </div>

      {tab === "create" && (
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
            <button disabled={loading || topic.trim().length < 3} className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm text-[var(--accent-fg)] disabled:opacity-50">{loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} Generate LinkedIn drafts</button>
          </form>

          <section className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Post editor</h2><span className="text-xs text-[var(--fg-muted)]">{accountName || "LinkedIn profile"}</span></div>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} maxLength={3000} rows={10} className="w-full resize-y rounded-md border border-[var(--border)] bg-transparent p-3 text-sm leading-relaxed text-[var(--fg)]" placeholder="Choose an AI draft or write your LinkedIn post..." />
            {imagePreview && <div className="relative inline-block"><img src={imagePreview} alt="Selected post image preview" className="max-h-56 max-w-full rounded-md border border-[var(--border)] object-contain" /><button type="button" onClick={() => { setImage(null); setImagePreview(""); if (imageInputRef.current) imageInputRef.current.value = ""; }} aria-label="Remove image" className="absolute right-2 top-2 rounded-full bg-black/75 p-1.5 text-white"><CloseIcon size={14} /></button></div>}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:bg-[var(--surface-subtle)]"><ImagePlus size={14} /> {image ? "Change image" : "Add image"}<input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/gif" className="sr-only" onChange={chooseImage} /></label>
              <span className="font-mono text-xs text-[var(--fg-muted)]">{content.length}/3000 · JPG/PNG/GIF up to 5 MB</span>
            </div>
            <div className="flex justify-end"><button type="button" onClick={publish} disabled={!connected || publishing || !content.trim()} className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-sm text-[var(--accent-fg)] disabled:opacity-50">{publishing ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Publish to LinkedIn</button></div>
            {drafts.length > 0 && <div className="space-y-3 border-t border-[var(--border)] pt-4"><h3 className="text-sm font-medium">Generated variations</h3>{drafts.map((draft, index) => <article key={index} className="rounded-md border border-[var(--border)] p-3"><div className="mb-2 flex items-center justify-between gap-2"><span className="text-xs font-medium">{draft.angle}</span><button type="button" onClick={() => setContent(draft.text)} className="text-xs underline underline-offset-4">Use draft</button></div><p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--fg-muted)]">{draft.text}</p></article>)}</div>}
          </section>
        </div>
      )}

      {tab === "posts" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Posts from your LinkedIn profile</h2><p className="mt-1 text-xs text-[var(--fg-muted)]">Posts retrieved directly from LinkedIn, not just those published through PostX.</p></div><button onClick={() => void loadPosts()} disabled={postsLoading || !connected} className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-xs disabled:opacity-50"><RefreshCw size={13} className={postsLoading ? "animate-spin" : ""} /> Refresh</button></div>
          {postsError && <PermissionNotice message={postsError} />}
          {postsLoading && <p className="py-10 text-center text-sm text-[var(--fg-muted)]">Loading LinkedIn posts…</p>}
          {!postsLoading && !postsError && remotePosts.length === 0 && <div className="rounded-lg border border-dashed border-[var(--border)] p-10 text-center text-sm text-[var(--fg-muted)]">No posts returned by LinkedIn yet.</div>}
          <div className="grid gap-3">
            {remotePosts.map((post) => <article key={post.id} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-[10px] text-[var(--fg-subtle)]">{post.createdAt ? new Date(post.createdAt).toLocaleString() : "LinkedIn post"}</span><button onClick={() => { setPostId(post.id); setTab("post"); }} className="text-xs underline underline-offset-4">View insights</button></div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{post.commentary || post.content?.article?.title || "Media post"}</p>
              <p className="mt-3 break-all font-mono text-[10px] text-[var(--fg-subtle)]">{post.id}</p>
            </article>)}
          </div>
          {hasMorePosts && <div className="flex justify-center"><button onClick={() => void loadPosts(false)} disabled={postsLoading} className="rounded-md border border-[var(--border)] px-4 py-2 text-xs disabled:opacity-50">{postsLoading ? "Loading…" : "Load more posts"}</button></div>}
        </section>
      )}

      {tab === "overview" && (
        <section className="space-y-4">
          <div><h2 className="text-lg font-semibold">Account content overview</h2><p className="mt-1 text-xs text-[var(--fg-muted)]">Lifetime aggregate performance across your LinkedIn posts.</p></div>
          {overviewError && <PermissionNotice message={overviewError} />}
          <div className="flex justify-end"><button onClick={() => void loadOverview()} disabled={overviewLoading || !connected} className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-xs disabled:opacity-50"><RefreshCw size={13} className={overviewLoading ? "animate-spin" : ""} /> Refresh analytics</button></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {["IMPRESSION","MEMBERS_REACHED","REACTION","COMMENT","RESHARE"].map((metric, i) => <MetricCard key={metric} label={metricLabels[metric]} value={overviewMetrics?.[metric]} icon={[Eye, TrendingUp, ThumbsUp, MessageCircle, RefreshCw][i]} />)}
          </div>
        </section>
      )}

      {tab === "monthly" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Monthly performance</h2><p className="mt-1 text-xs text-[var(--fg-muted)]">Daily impression trend and monthly engagement totals.</p></div><div className="flex items-center gap-2"><button onClick={() => changeMonth(-1)} aria-label="Previous month" className="rounded-md border border-[var(--border)] p-2"><ChevronLeft size={14} /></button><span className="min-w-28 text-center text-sm font-medium">{new Date(year, month - 1).toLocaleString("en", { month: "long", year: "numeric" })}</span><button onClick={() => changeMonth(1)} aria-label="Next month" disabled={year === now.getFullYear() && month >= now.getMonth() + 1} className="rounded-md border border-[var(--border)] p-2 disabled:opacity-40"><ChevronRight size={14} /></button><button onClick={() => void loadMonthly()} disabled={monthlyLoading || !connected} className="rounded-md border border-[var(--border)] p-2" aria-label="Refresh monthly analytics"><RefreshCw size={14} className={monthlyLoading ? "animate-spin" : ""} /></button></div></div>
          {monthlyError && <PermissionNotice message={monthlyError} />}
          {!monthly && !monthlyError && <PermissionNotice message="Monthly metrics require r_member_postAnalytics approval in LinkedIn Community Management API." />}
          {monthly && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{["IMPRESSION","REACTION","COMMENT","RESHARE"].map((metric, i) => <MetricCard key={metric} label={metricLabels[metric]} value={(monthly[metric] || []).reduce((sum, point) => sum + Number(point.count || 0), 0)} icon={[Eye, ThumbsUp, MessageCircle, RefreshCw][i]} />)}</div>}
          {monthly && <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"><h3 className="text-sm font-medium">Daily impressions</h3><div className="mt-5 flex h-44 items-end gap-1">{dailyData.map((item) => { const max = Math.max(1, ...dailyData.map((d) => d.impressions)); return <div key={item.day} title={`Day ${item.day}: ${number(item.impressions)} impressions`} className="flex min-w-0 flex-1 flex-col justify-end"><div className="rounded-t-sm bg-[var(--fg)] opacity-75" style={{ height: `${Math.max(2, item.impressions / max * 100)}%` }} /></div>; })}</div><div className="mt-2 flex justify-between text-[10px] text-[var(--fg-subtle)]"><span>1</span><span>15</span><span>{new Date(year, month, 0).getDate()}</span></div></div>}
        </section>
      )}

      {tab === "post" && (
        <section className="max-w-3xl space-y-4">
          <div><h2 className="text-lg font-semibold">Individual post insights</h2><p className="mt-1 text-xs text-[var(--fg-muted)]">Paste a LinkedIn post URN to load its own analytics dashboard.</p></div>
          <form onSubmit={loadPostAnalytics} className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row"><input value={postId} onChange={(e) => setPostId(e.target.value)} placeholder="urn:li:share:..." className="min-w-0 flex-1 rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /><button disabled={analyticsLoading || !postId.trim()} className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-sm text-[var(--accent-fg)] disabled:opacity-50">{analyticsLoading ? <Loader2 size={14} className="animate-spin" /> : <BarChart3 size={14} />} Load analytics</button></form>
          {analyticsError && <PermissionNotice message={analyticsError} />}
          {postMetrics && <><div className="break-all rounded-md border border-[var(--border)] p-3 font-mono text-xs text-[var(--fg-muted)]">{postId}</div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(metricLabels).map(([key, label], i) => <MetricCard key={key} label={label} value={postMetrics[key]} icon={[Eye, TrendingUp, ThumbsUp, MessageCircle, RefreshCw][i]} />)}</div></>}
        </section>
      )}
    </div>
  );
}

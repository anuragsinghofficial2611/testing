"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BarChart3, Check, CheckCircle2, Clock3,
  FileText, Image as ImageIcon, Layers3, Linkedin, LockKeyhole,
  PenLine, ShieldCheck, Sparkles, Workflow, WandSparkles,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { PostXMark, XLogo } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-provider";
import { MAX_POST_LENGTH, weightedLength } from "@/lib/x-text";

const SAMPLE_PRESETS = [
  "Shipped a new feature today. The best tools do not add more noise to your workflow — they make the important work feel effortless.",
  "A useful lesson from building in public: consistency is not about posting more. It is about making it easier to share what you are learning.",
];

const WORKFLOW = [
  ["01", "Create your workspace", "Register with email, or sign in with Google or GitHub when those providers are configured."],
  ["02", "Connect a platform", "Authorize X or LinkedIn separately. Connecting one platform does not connect the other."],
  ["03", "Shape the message", "Write from scratch or generate draft variations with Gemini or OpenAI. You stay in control of the final copy."],
  ["04", "Review and publish", "Check the platform-specific preview and constraints, make your edits, then publish through your connected account."],
  ["05", "Learn from the output", "Return to your publishing history and explore available post or account insights."],
];

const CAPABILITIES = [
  { icon: WandSparkles, title: "AI-assisted writing", text: "Turn a topic and a little context into three starting points. Choose a direction, edit it, or write from scratch." },
  { icon: PenLine, title: "Purpose-built composers", text: "Separate writing experiences respect each platform’s content style, publishing rules, and constraints." },
  { icon: ImageIcon, title: "Image publishing", text: "Add JPG, PNG, or GIF creative to LinkedIn posts and review the content before publishing." },
  { icon: FileText, title: "Publishing history", text: "Keep a per-user record of X publishing attempts, including outcomes, so you can revisit what you shipped." },
  { icon: BarChart3, title: "Content insights", text: "Explore LinkedIn post and account metrics, monthly activity, and individual post insights when API access allows." },
  { icon: ShieldCheck, title: "Account-level security", text: "Keep PostX sign-in separate from social account authorization. Social tokens remain on the server." },
];

export function LandingView() {
  const { user, loading } = useAuth();
  const [sampleText, setSampleText] = useState(SAMPLE_PRESETS[0]);
  const charCount = useMemo(() => weightedLength(sampleText), [sampleText]);
  const overLimit = charCount > MAX_POST_LENGTH;
  const primaryHref = user ? "/dashboard" : "/register";

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--bg)] text-[var(--fg)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="PostX home">
            <PostXMark size={22} />
            <span className="text-[15px] font-semibold tracking-tight">PostX</span>
            <span className="hidden rounded border border-[var(--border)] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[var(--fg-subtle)] sm:inline">STUDIO</span>
          </Link>
          <nav className="hidden items-center gap-7 text-[13px] text-[var(--fg-muted)] md:flex" aria-label="Main navigation">
            <a href="#platforms" className="transition-colors hover:text-[var(--fg)]">Platforms</a>
            <a href="#workflow" className="transition-colors hover:text-[var(--fg)]">How it works</a>
            <a href="#capabilities" className="transition-colors hover:text-[var(--fg)]">Capabilities</a>
            <a href="#security" className="transition-colors hover:text-[var(--fg)]">Security</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {!loading && user ? (
              <Link href="/dashboard" className="inline-flex h-9 items-center gap-2 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-85">Open workspace <ArrowUpRight size={14} /></Link>
            ) : (
              <>
                <Link href="/login" className="hidden h-9 items-center px-3 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] sm:inline-flex">Sign in</Link>
                <Link href="/register" className="inline-flex h-9 items-center gap-2 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-85">Get started <ArrowUpRight size={14} /></Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="relative border-b border-[var(--border)]">
        <div className="pointer-events-none absolute inset-0 bg-hairline-grid opacity-40" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,var(--surface-subtle),transparent_68%)] opacity-80" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 lg:pt-28">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--fg)]" /> One workspace. Two platforms.</div>
            <h1 className="mt-7 max-w-2xl font-serif text-[clamp(3.6rem,7vw,6.6rem)] leading-[0.91] tracking-[-0.055em]">Your ideas,<br /><span className="italic text-[var(--fg-muted)]">everywhere</span><span> they matter.</span></h1>
            <p className="mt-7 max-w-xl text-[15px] leading-7 text-[var(--fg-muted)] sm:text-base">Meet the social publishing studio built for X and LinkedIn. Shape sharper posts with AI, fine-tune them in purpose-built editors, publish through your own accounts, and understand what happens next.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href={primaryHref} className="group inline-flex h-12 items-center gap-3 rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] transition-all hover:gap-4 hover:opacity-90">{user ? "Open your workspace" : "Start creating with PostX"} <ArrowRight size={16} /></Link>
              <a href="#platforms" className="inline-flex h-12 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-medium hover:border-[var(--border-strong)]">Explore the platform <ArrowUpRight size={15} /></a>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[var(--border)] pt-5 text-[11px] text-[var(--fg-subtle)]">
              <span className="inline-flex items-center gap-2"><Check size={13} /> X + LinkedIn studios</span>
              <span className="inline-flex items-center gap-2"><Check size={13} /> Gemini + OpenAI</span>
              <span className="inline-flex items-center gap-2"><Check size={13} /> Your accounts, your control</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[650px] lg:ml-auto">
            <div className="absolute -inset-5 rounded-2xl bg-[var(--surface-subtle)] opacity-60 blur-2xl" />
            <div className="relative overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl shadow-black/10">
              <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2.5"><PostXMark size={17} /><span className="text-xs font-semibold">Your publishing workspace</span></div>
                <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /><span className="font-mono text-[9px] uppercase tracking-wider text-[var(--fg-subtle)]">Studio preview</span></div>
              </div>
              <div className="grid grid-cols-[116px_1fr] sm:grid-cols-[148px_1fr]">
                <aside className="border-r border-[var(--border)] bg-[var(--surface-subtle)]/70 p-3 sm:p-4">
                  <p className="mb-3 px-2 font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--fg-subtle)]">Platforms</p>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 rounded-md bg-[var(--surface)] px-2.5 py-2 text-[11px] font-medium shadow-sm"><XLogo size={13} /> X Studio</div>
                    <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[11px] text-[var(--fg-muted)]"><Linkedin size={13} /> LinkedIn</div>
                  </div>
                  <p className="mb-3 mt-8 px-2 font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--fg-subtle)]">Workspace</p>
                  <div className="space-y-3 px-2 text-[10px] text-[var(--fg-muted)]">
                    <div className="flex items-center gap-2"><Layers3 size={12} /> Connections</div>
                    <div className="flex items-center gap-2"><Clock3 size={12} /> History</div>
                    <div className="flex items-center gap-2"><BarChart3 size={12} /> Insights</div>
                  </div>
                </aside>
                <div className="min-w-0 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3"><div><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">X publishing</p><h2 className="mt-1 text-lg font-semibold tracking-tight">Create a post</h2></div><span className="rounded border border-[var(--border)] px-2 py-1 font-mono text-[9px] text-[var(--fg-subtle)]">01 / COMPOSE</span></div>
                  <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3.5 sm:p-4">
                    <div className="mb-3 flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-[11px] font-medium"><Sparkles size={13} /> Draft with AI</span><span className="font-mono text-[9px] text-[var(--fg-subtle)]">GEMINI / OPENAI</span></div>
                    <div className="flex gap-2"><div className="h-7 flex-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[9px] text-[var(--fg-subtle)]">A lesson, launch, or idea to share...</div><div className="flex h-7 items-center gap-1 rounded bg-[var(--accent)] px-2.5 text-[9px] font-medium text-[var(--accent-fg)]"><WandSparkles size={10} /> Generate</div></div>
                    <div className="mt-3 grid grid-cols-3 gap-2">{["A clear take", "A short story", "A bold angle"].map((item, index) => <div key={item} className={index === 0 ? "rounded border border-[var(--border-strong)] bg-[var(--surface)] p-2" : "rounded border border-[var(--border)] p-2"}><span className="font-mono text-[8px] text-[var(--fg-subtle)]">OPTION 0{index + 1}</span><p className="mt-1 text-[9px] font-medium leading-4">{item}</p></div>)}</div>
                  </div>
                  <div className="mt-3 rounded-lg border border-[var(--border)] p-3.5 sm:p-4">
                    <div className="flex items-center justify-between"><span className="text-[11px] font-medium">Live composer</span><span className="font-mono text-[9px] text-[var(--fg-subtle)]">X PREVIEW</span></div>
                    <label htmlFor="postx-landing-composer" className="sr-only">Try the PostX composer</label>
                    <textarea id="postx-landing-composer" value={sampleText} onChange={(event) => setSampleText(event.target.value)} rows={4} className="mt-3 w-full resize-none bg-transparent text-[11px] leading-5 text-[var(--fg)] outline-none" />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                      <div className="flex gap-1.5">{SAMPLE_PRESETS.map((preset, index) => <button key={index} type="button" onClick={() => setSampleText(preset)} className="rounded border border-[var(--border)] px-2 py-1 font-mono text-[8px] text-[var(--fg-muted)] hover:text-[var(--fg)]">Example {index + 1}</button>)}</div>
                      <span className={overLimit ? "font-mono text-[9px] text-red-500" : "font-mono text-[9px] text-[var(--fg-muted)]"}>{charCount} / {MAX_POST_LENGTH} weighted</span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3"><span className="text-[9px] text-[var(--fg-subtle)]">Review before publishing</span><div className="flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-2 text-[10px] font-semibold text-[var(--accent-fg)]">Publish post <ArrowUpRight size={11} /></div></div>
                </div>
              </div>
              <div className="grid grid-cols-3 border-t border-[var(--border)] bg-[var(--surface-subtle)]/60">
                <div className="border-r border-[var(--border)] px-3 py-3 text-center"><p className="font-mono text-[8px] uppercase tracking-wider text-[var(--fg-subtle)]">Create</p><p className="mt-1 text-[10px] font-medium">AI + manual</p></div>
                <div className="border-r border-[var(--border)] px-3 py-3 text-center"><p className="font-mono text-[8px] uppercase tracking-wider text-[var(--fg-subtle)]">Publish</p><p className="mt-1 text-[10px] font-medium">Your accounts</p></div>
                <div className="px-3 py-3 text-center"><p className="font-mono text-[8px] uppercase tracking-wider text-[var(--fg-subtle)]">Understand</p><p className="mt-1 text-[10px] font-medium">History + insights</p></div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-xl sm:block"><div className="flex items-center gap-2 text-[10px] font-medium"><ShieldCheck size={13} /> Credentials stay server-side</div><p className="mt-1 text-[9px] text-[var(--fg-subtle)]">Independent platform authorization</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {[["02", "Dedicated publishing studios", "One for X. One for LinkedIn."], ["AI", "Your writing copilot", "Gemini and OpenAI integrations."], ["01", "Connected workflow", "Create, publish, review, improve."]].map(([value, label, note]) => <div key={label} className="flex items-start justify-between gap-4 border-t border-[var(--border)] py-5"><div><p className="text-sm font-semibold">{label}</p><p className="mt-1 text-xs text-[var(--fg-muted)]">{note}</p></div><span className="font-serif text-4xl italic tracking-tight text-[var(--fg-muted)]">{value}</span></div>)}
        </div>
      </section>

      <section id="platforms" className="scroll-mt-24 border-y border-[var(--border)] bg-[var(--surface-subtle)]/45">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="max-w-2xl"><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--fg-subtle)]">Two platforms. Different playbooks.</p><h2 className="mt-4 font-serif text-4xl leading-[1.02] tracking-tight sm:text-5xl">One home for your <span className="italic text-[var(--fg-muted)]">social workflow.</span></h2><p className="mt-4 text-sm leading-6 text-[var(--fg-muted)]">X and LinkedIn are not the same conversation. PostX gives each platform its own studio, drafting logic, connection, and publishing path.</p></div>
          <div className="mt-12 grid gap-4 lg:grid-cols-2">
            <article className="group relative flex min-h-[340px] flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-strong)] sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[var(--border)] opacity-50 transition-transform duration-500 group-hover:scale-110" />
              <div className="relative flex items-center justify-between"><div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)]"><XLogo size={22} /></div><span className="font-mono text-[10px] tracking-[0.16em] text-[var(--fg-subtle)]">STUDIO / 01</span></div>
              <div className="relative mt-8"><h3 className="text-2xl font-semibold tracking-tight">Write for X</h3><p className="mt-3 max-w-lg text-sm leading-6 text-[var(--fg-muted)]">Generate multiple post angles, refine every line, and keep an eye on X’s weighted character limit with a live preview.</p></div>
              <ul className="relative mt-6 grid gap-2 sm:grid-cols-2">{["AI draft variations", "Weighted character counter", "Live post preview", "Publishing history"].map((item) => <li key={item} className="flex items-center gap-2 text-xs text-[var(--fg-muted)]"><CheckCircle2 size={13} /> {item}</li>)}</ul>
              <div className="relative mt-auto border-t border-[var(--border)] pt-6"><Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold transition-all group-hover:gap-3">Explore X Studio <ArrowRight size={15} /></Link></div>
            </article>
            <article className="group relative flex min-h-[340px] flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-strong)] sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[var(--border)] opacity-50 transition-transform duration-500 group-hover:scale-110" />
              <div className="relative flex items-center justify-between"><div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)]"><Linkedin size={22} /></div><span className="font-mono text-[10px] tracking-[0.16em] text-[var(--fg-subtle)]">STUDIO / 02</span></div>
              <div className="relative mt-8"><h3 className="text-2xl font-semibold tracking-tight">Create for LinkedIn</h3><p className="mt-3 max-w-lg text-sm leading-6 text-[var(--fg-muted)]">Build professional posts with platform-specific tones and formats, then publish text or image-led updates.</p></div>
              <ul className="relative mt-6 grid gap-2 sm:grid-cols-2">{["LinkedIn-native AI prompts", "Tone and format controls", "Image attachments", "Your published posts"].map((item) => <li key={item} className="flex items-center gap-2 text-xs text-[var(--fg-muted)]"><CheckCircle2 size={13} /> {item}</li>)}</ul>
              <div className="relative mt-auto border-t border-[var(--border)] pt-6"><Link href="/linkedin" className="inline-flex items-center gap-2 text-sm font-semibold transition-all group-hover:gap-3">Explore LinkedIn Studio <ArrowRight size={15} /></Link></div>
            </article>
          </div>
        </div>
      </section>

      <section id="workflow" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-32 lg:self-start"><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--fg-subtle)]">From first thought to published post</p><h2 className="mt-4 max-w-md font-serif text-4xl leading-[1.02] tracking-tight sm:text-5xl">A workflow that <span className="italic text-[var(--fg-muted)]">stays yours.</span></h2><p className="mt-5 max-w-sm text-sm leading-6 text-[var(--fg-muted)]">PostX helps you move from idea to publish without taking the final decision away from you. Here is how each post moves through the studio.</p><div className="mt-8 inline-flex items-center gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-[11px] text-[var(--fg-muted)]"><Workflow size={14} /> Your process, clearly connected</div></div>
          <div className="relative"><div className="absolute bottom-8 left-[19px] top-8 w-px bg-[var(--border)] sm:left-[23px]" /><div className="space-y-3">{WORKFLOW.map(([step, title, text]) => <div key={step} className="relative grid grid-cols-[40px_1fr] gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 sm:grid-cols-[48px_1fr] sm:gap-5 sm:p-6"><div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)] font-mono text-[10px] sm:h-12 sm:w-12">{step}</div><div className="pt-0.5"><h3 className="text-sm font-semibold sm:text-base">{title}</h3><p className="mt-2 max-w-xl text-xs leading-5 text-[var(--fg-muted)] sm:text-sm sm:leading-6">{text}</p></div></div>)}</div></div>
        </div>
      </section>

      <section id="capabilities" className="scroll-mt-24 border-y border-[var(--border)]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--fg-subtle)]">Inside the studio</p><h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">Everything in its <span className="italic text-[var(--fg-muted)]">right place.</span></h2></div><p className="max-w-sm text-sm leading-6 text-[var(--fg-muted)]">A focused set of tools for the complete publishing loop — not another crowded dashboard.</p></div>
          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{CAPABILITIES.map((item, index) => { const Icon = item.icon; return <article key={item.title} className="border-t border-[var(--border)] pt-5"><div className="flex items-center justify-between"><div className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)]"><Icon size={16} /></div><span className="font-mono text-[9px] text-[var(--fg-subtle)]">0{index + 1}</span></div><h3 className="mt-5 text-sm font-semibold">{item.title}</h3><p className="mt-2 text-xs leading-6 text-[var(--fg-muted)]">{item.text}</p></article>; })}</div>
        </div>
      </section>

      <section id="security" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="p-7 sm:p-10 lg:p-12"><div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)]"><LockKeyhole size={19} /></div><p className="mt-7 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">Designed with clear boundaries</p><h2 className="mt-3 max-w-md font-serif text-4xl leading-[1.02] tracking-tight sm:text-5xl">Your accounts.<br /><span className="italic text-[var(--fg-muted)]">Your authorization.</span></h2><p className="mt-5 max-w-md text-sm leading-6 text-[var(--fg-muted)]">Signing in to PostX is not the same as connecting a social account. Each platform is authorized independently, and its credentials are handled by the backend.</p></div>
            <div className="border-t border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10 lg:border-l lg:border-t-0 lg:p-12">
              <div className="space-y-6">
                {[
                  ["Separate application sign-in", "Email and password, Google, or GitHub authenticate your PostX workspace."],
                  ["Independent platform authorization", "X uses OAuth 2.0 Authorization Code with PKCE. LinkedIn has its own OAuth connection."],
                  ["Server-side social credentials", "Access tokens are stored and used by the backend, not exposed to browser JavaScript."],
                  ["Permission-aware integrations", "Publishing, remote post access, and analytics depend on the scopes and API access granted by each platform."],
                ].map(([title, text], index) => <div key={title} className="flex gap-4"><div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] font-mono text-[9px] text-[var(--fg-muted)]">0{index + 1}</div><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1.5 text-xs leading-5 text-[var(--fg-muted)]">{text}</p></div></div>)}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-6"><Link href="/connections" className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] px-3.5 py-2.5 text-xs font-semibold hover:border-[var(--border-strong)]">Explore connections <ArrowUpRight size={13} /></Link><span className="text-[10px] text-[var(--fg-subtle)]">Disconnect access whenever you choose.</span></div>
            </div>
          </div>
        </div>
        <p className="mt-4 max-w-4xl text-[10px] leading-5 text-[var(--fg-subtle)]">Platform access note: X API availability and usage limits are controlled by your X developer project. LinkedIn remote post reading and creator analytics require the relevant LinkedIn API product access and member permissions; connecting a profile alone does not guarantee those capabilities.</p>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface-subtle)]/45">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-center">
          <div className="max-w-2xl"><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--fg-subtle)]">Your next post starts here</p><h2 className="mt-4 font-serif text-4xl leading-[1.02] tracking-tight sm:text-6xl">Make every post <span className="italic text-[var(--fg-muted)]">more intentional.</span></h2><p className="mt-4 max-w-xl text-sm leading-6 text-[var(--fg-muted)]">Bring your ideas, connect your platforms, and build a publishing rhythm you can actually maintain.</p></div>
          <Link href={primaryHref} className="inline-flex h-12 shrink-0 items-center gap-3 rounded-md bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-all hover:gap-4 hover:opacity-90">{user ? "Go to your workspace" : "Create your workspace"} <ArrowRight size={16} /></Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold"><PostXMark size={17} /> PostX</Link>
        <p className="text-[var(--fg-subtle)]">One workspace. Two platforms. A clearer way to publish.</p>
        <div className="flex flex-wrap items-center gap-5 text-[var(--fg-muted)]"><Link href="/login" className="hover:text-[var(--fg)]">Sign in</Link><Link href="/register" className="hover:text-[var(--fg)]">Create account</Link><Link href="/connections" className="hover:text-[var(--fg)]">Connections</Link></div>
      </footer>
    </main>
  );
}

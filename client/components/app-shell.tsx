"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  History,
  Linkedin,
  LogOut,
  Menu,
  Settings,
  SlidersHorizontal,
  X as CloseIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { PostXMark, XLogo } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-provider";

const UTILITY_ITEMS = [
  { href: "/connections", label: "Connections", icon: SlidersHorizontal, aliases: ["/xoauth"] },
  { href: "/history", label: "History", icon: History, aliases: [] },
  { href: "/settings", label: "Settings", icon: Settings, aliases: [] },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, xAccount, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const activePlatform = pathname.startsWith("/linkedin") ? "linkedin" : "x";

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMobileNavOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const initials = (user?.name || user?.email || "U")
    .split(/\\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <Link
              href="/dashboard"
              className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--fg)]"
            >
              <PostXMark size={18} />
              <span>PostX</span>
            </Link>

            <span className="hidden h-5 w-px bg-[var(--border)] sm:block" aria-hidden="true" />

            <nav
              aria-label="Publishing platform"
              className="inline-flex shrink-0 items-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
            >
              <Link
                href="/dashboard"
                aria-current={activePlatform === "x" ? "page" : undefined}
                className={`inline-flex h-8 items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors ${
                  activePlatform === "x"
                    ? "bg-[var(--surface)] text-[var(--fg)] shadow-sm"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                <XLogo size={13} />
                <span>X</span>
              </Link>
              <Link
                href="/linkedin"
                aria-current={activePlatform === "linkedin" ? "page" : undefined}
                className={`inline-flex h-8 items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors ${
                  activePlatform === "linkedin"
                    ? "bg-[var(--surface)] text-[var(--fg)] shadow-sm"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                <Linkedin size={13} />
                <span>LinkedIn</span>
              </Link>
            </nav>

            <nav aria-label="Workspace" className="hidden items-center gap-4 lg:flex">
              {UTILITY_ITEMS.map((item) => {
                const active = pathname === item.href || item.aliases.includes(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-xs transition-colors ${
                      active
                        ? "font-medium text-[var(--fg)]"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <Link
              href="/connections"
              aria-label={xAccount ? `X connected as @${xAccount.username}` : "Connect X"}
              title={xAccount ? `@${xAccount.username}` : "Connect X"}
              className={`hidden items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors sm:inline-flex ${
                xAccount
                  ? "border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--border-strong)]"
                  : "border-dashed border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${xAccount ? "bg-emerald-500" : "bg-[var(--fg-subtle)]"}`} />
              <XLogo size={11} />
              <span>{xAccount ? `@${xAccount.username}` : "Connect X"}</span>
            </Link>

            <ThemeToggle />

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-label="Open account menu"
                className="inline-flex h-8 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fg)]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-[var(--fg)] font-mono text-[10px] font-semibold text-[var(--bg)]">
                  {initials}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline">{user?.name}</span>
                <ChevronDown size={13} className="text-[var(--fg-muted)]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-md border border-[var(--border)] bg-[var(--surface)] py-1 shadow-lg">
                  <div className="border-b border-[var(--border)] px-3 py-2.5">
                    <p className="truncate text-xs font-medium text-[var(--fg)]">{user?.name}</p>
                    <p className="truncate font-mono text-[11px] text-[var(--fg-muted)]">{user?.email}</p>
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
                  >
                    <Settings size={13} />
                    Account settings
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
                  >
                    <LogOut size={13} />
                    Sign out
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle workspace navigation"
              aria-expanded={mobileNavOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-muted)] lg:hidden"
            >
              {mobileNavOpen ? <CloseIcon size={15} /> : <Menu size={15} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            aria-label="Workspace"
            className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-2 lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 sm:flex-row">
              {UTILITY_ITEMS.map((item) => {
                const active = pathname === item.href || item.aliases.includes(pathname);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
                      active
                        ? "bg-[var(--surface-subtle)] font-medium text-[var(--fg)]"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    <Icon size={14} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}

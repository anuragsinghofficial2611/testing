"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogOut,
  Monitor,
  Moon,
  Sun,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ThemeToggle, useTheme, type ThemePreference } from "@/components/theme-provider";
import { apiFetch, type User } from "@/lib/api";

const THEME_OPTIONS: { id: ThemePreference; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

export function SettingsView() {
  const { user, xAccount, setUser, setXAccount, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  const [name, setName] = useState(user?.name || "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordErr, setPasswordErr] = useState("");

  const [confirmDelete, setConfirmDelete] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState("");

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileErr("");
    setProfileMsg("");

    try {
      const data = await apiFetch<{ user: User }>("/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ name }),
      });
      setUser(data.user);
      setProfileMsg("Profile updated.");
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSavePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordErr("");
    setPasswordMsg("");

    try {
      const data = await apiFetch<{ user: User }>("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setUser(data.user);
      setCurrentPassword("");
      setNewPassword("");
      setPasswordMsg(
        user?.hasPassword ? "Password updated." : "Password added to your account."
      );
    } catch (err) {
      setPasswordErr(err instanceof Error ? err.message : "Failed to update password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmDelete !== "DELETE") return;
    setDeleting(true);
    setDeleteErr("");

    try {
      await apiFetch("/auth/account", { method: "DELETE" });
      setUser(null);
      setXAccount(null);
      router.push("/");
    } catch (err) {
      setDeleteErr(err instanceof Error ? err.message : "Could not delete account.");
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">
            Preferences &amp; Account
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Settings
          </h1>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)]"
        >
          <LogOut size={13} />
          Sign out
        </button>
      </div>

      <div className="space-y-8">
        {/* Theme Section */}
        <section className="grid gap-6 border-b border-[var(--border)] pb-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold">Appearance</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              Choose Light, Dark, or follow your operating system preference. Saved locally across
              sessions.
            </p>
          </div>
          <div className="md:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="grid w-full grid-cols-3 gap-2 sm:w-auto">
                {THEME_OPTIONS.map(({ id, label, icon: Icon }) => {
                  const active = theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTheme(id)}
                      className={`inline-flex items-center justify-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
                        active
                          ? "border-[var(--border-strong)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                      }`}
                    >
                      <Icon size={13} />
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="hidden items-center gap-2 sm:flex">
                <span className="font-mono text-[11px] text-[var(--fg-subtle)]">Quick toggle</span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </section>

        {/* Profile Section */}
        <section className="grid gap-6 border-b border-[var(--border)] pb-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold">Profile</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              Your PostX workspace identity and connected authentication providers.
            </p>
          </div>
          <div className="md:col-span-8">
            <form
              onSubmit={handleSaveProfile}
              className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]">
                  Email
                </label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-3 font-mono text-xs text-[var(--fg-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-name"
                  className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Display name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--fg)] outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--fg-muted)]">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                    Login methods:
                  </span>
                  {user?.hasPassword && (
                    <span className="rounded-sm border border-[var(--border)] px-2 py-0.5 font-mono text-[11px]">
                      password
                    </span>
                  )}
                  {user?.providers.map((provider) => (
                    <span
                      key={provider}
                      className="rounded-sm border border-[var(--border)] px-2 py-0.5 font-mono text-[11px]"
                    >
                      {provider}
                    </span>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={profileSaving || name.trim().length < 2 || name.trim() === (user?.name || "")}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-1.5 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {profileSaving && <Loader2 size={13} className="animate-spin" />}
                  Save profile
                </button>
              </div>

              {profileErr && (
                <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle size={14} /> {profileErr}
                </p>
              )}
              {profileMsg && (
                <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 size={14} /> {profileMsg}
                </p>
              )}
            </form>
          </div>
        </section>

        {/* Password Section */}
        <section className="grid gap-6 border-b border-[var(--border)] pb-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold">
              {user?.hasPassword ? "Change password" : "Set a password"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              {user?.hasPassword
                ? "Update your PostX account password."
                : "Add a password so you can also sign in with email and password."}
            </p>
          </div>
          <div className="md:col-span-8">
            <form
              onSubmit={handleSavePassword}
              className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              {user?.hasPassword && (
                <div>
                  <label
                    htmlFor="current-password"
                    className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
                  >
                    Current password
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block text-xs font-medium text-[var(--fg-muted)]"
                >
                  New password (min 8 characters)
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              <div className="flex items-center justify-end border-t border-[var(--border)] pt-4">
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-1.5 text-xs font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {passwordSaving && <Loader2 size={13} className="animate-spin" />}
                  {user?.hasPassword ? "Update password" : "Set password"}
                </button>
              </div>

              {passwordErr && (
                <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle size={14} /> {passwordErr}
                </p>
              )}
              {passwordMsg && (
                <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 size={14} /> {passwordMsg}
                </p>
              )}
            </form>
          </div>
        </section>

        {/* X Integration Quick Summary */}
        <section className="grid gap-6 border-b border-[var(--border)] pb-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold">X Publishing Account</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              Manage your connected X account independently of your PostX login.
            </p>
          </div>
          <div className="md:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
              <div>
                <p className="text-sm font-medium">
                  {xAccount ? `Connected as @${xAccount.username}` : "Not connected"}
                </p>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  {xAccount
                    ? `Authorized on ${new Date(xAccount.connectedAt).toLocaleDateString()}`
                    : "Link an X account to enable direct publishing."}
                </p>
              </div>
              <Link
                href="/connections"
                className="rounded-md border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)]"
              >
                Manage connection
              </Link>
            </div>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold text-red-600 dark:text-red-400">
              Delete account
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              Permanently removes your PostX user record, active sessions, connected X tokens,
              and post history.
            </p>
          </div>
          <div className="md:col-span-8">
            <div className="space-y-3 rounded-lg border border-red-500/30 bg-[var(--surface)] p-5">
              <label
                htmlFor="confirm-delete"
                className="block text-xs text-[var(--fg-muted)]"
              >
                Type <span className="font-mono font-semibold text-[var(--fg)]">DELETE</span> to
                confirm
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="confirm-delete"
                  type="text"
                  value={confirmDelete}
                  onChange={(e) => setConfirmDelete(e.target.value)}
                  placeholder="DELETE"
                  className="h-9 w-40 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-xs outline-none focus:border-red-500"
                />
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={confirmDelete !== "DELETE" || deleting}
                  className="inline-flex items-center gap-1.5 rounded-md border border-red-500/50 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400"
                >
                  {deleting ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Trash2 size={13} />
                  )}
                  Delete my account
                </button>
              </div>
              {deleteErr && (
                <p className="text-xs text-red-600 dark:text-red-400">{deleteErr}</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { ProtectedRoute } from "@/components/auth-provider";
import { XConnectionPanel } from "@/components/x-connection-panel";

export const metadata = {
  title: "Connect X",
};

export default function LegacyXOAuthPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <Suspense fallback={<div className="p-8 font-mono text-xs text-[var(--fg-muted)]">Loading connection...</div>}>
          <XConnectionPanel returnPath="/xoauth" />
        </Suspense>
      </AppShell>
    </ProtectedRoute>
  );
}

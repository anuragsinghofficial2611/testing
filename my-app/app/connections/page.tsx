import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { ProtectedRoute } from "@/components/auth-provider";
import { XConnectionPanel } from "@/components/x-connection-panel";

export const metadata = {
  title: "Connections",
};

export default function ConnectionsPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <Suspense fallback={<div className="p-8 font-mono text-xs text-[var(--fg-muted)]">Loading connection...</div>}>
          <XConnectionPanel returnPath="/connections" />
        </Suspense>
      </AppShell>
    </ProtectedRoute>
  );
}

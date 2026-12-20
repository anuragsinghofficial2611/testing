import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { ProtectedRoute } from "@/components/auth-provider";
import { XConnectionPanel } from "@/components/x-connection-panel";
import { LinkedInConnectionPanel } from "@/components/linkedin-connection-panel";

export const metadata = { title: "Connections" };

export default function ConnectionsPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <Suspense fallback={<div className="p-8 font-mono text-xs text-[var(--fg-muted)]">Loading connections...</div>}>
          <div className="mx-auto grid max-w-5xl gap-5 px-4 py-10 sm:px-6">
            <XConnectionPanel returnPath="/connections" />
            <LinkedInConnectionPanel returnPath="/connections" />
          </div>
        </Suspense>
      </AppShell>
    </ProtectedRoute>
  );
}

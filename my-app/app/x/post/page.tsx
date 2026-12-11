import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { ProtectedRoute } from "@/components/auth-provider";
import { StudioComposer } from "@/components/studio-composer";

export const metadata = {
  title: "Compose Post",
};

export default function LegacyXPostPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <Suspense fallback={<div className="p-8 font-mono text-xs text-[var(--fg-muted)]">Loading studio...</div>}>
          <StudioComposer />
        </Suspense>
      </AppShell>
    </ProtectedRoute>
  );
}

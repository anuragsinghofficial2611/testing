import { AppShell } from "@/components/app-shell";
import { ProtectedRoute } from "@/components/auth-provider";
import { HistoryView } from "@/components/history-view";

export const metadata = {
  title: "History",
};

export default function HistoryPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <HistoryView />
      </AppShell>
    </ProtectedRoute>
  );
}

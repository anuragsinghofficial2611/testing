import { AppShell } from "@/components/app-shell";
import { ProtectedRoute } from "@/components/auth-provider";
import { SettingsView } from "@/components/settings-view";

export const metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <SettingsView />
      </AppShell>
    </ProtectedRoute>
  );
}

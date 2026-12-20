import { AppShell } from "@/components/app-shell";
import { ProtectedRoute } from "@/components/auth-provider";
import { LinkedInStudio } from "@/components/linkedin-studio";

export const metadata = { title: "LinkedIn Studio" };

export default function LinkedInStudioPage() {
  return (
    <ProtectedRoute>
      <AppShell><LinkedInStudio /></AppShell>
    </ProtectedRoute>
  );
}

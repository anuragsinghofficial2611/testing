import { Suspense } from "react";
import { AuthScreen } from "@/components/auth-screen";

export const metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
      <AuthScreen mode="login" />
    </Suspense>
  );
}

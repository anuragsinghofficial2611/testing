import { Suspense } from "react";
import { AuthScreen } from "@/components/auth-screen";

export const metadata = {
  title: "Create account",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
      <AuthScreen mode="register" />
    </Suspense>
  );
}

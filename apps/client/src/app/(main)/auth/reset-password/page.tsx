"use client";

import { AuthShell } from "../_components/auth-shell";
import { ResetPasswordForm } from "../_components/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Reset password"
      subtitle="Enter your new password below."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}

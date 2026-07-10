"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AuthShell } from "../../_components/auth-shell";

type CallbackState = "loading" | "error" | "success";

export default function SsoCallbackPage() {
  const [state, setState] = useState<CallbackState>("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    setState("success");
  }, []);

  return (
    <AuthShell
      title={
        state === "loading" ? "Completing sign in"
        : state === "error" ? "Sign in failed"
        : "Redirecting..."
      }
      subtitle={
        state === "loading" ? "Exchanging your credentials..."
        : state === "error" ? "We couldn't complete your sign in."
        : "You're signed in. Taking you to your workspace."
      }
    >
      <div className="flex flex-col items-center gap-4 py-4">
        {state === "loading" && <Spinner className="size-8" />}
        {state === "error" && (
          <div className="flex w-full flex-col gap-3">
            <p className="text-center text-destructive text-sm">{errorMessage}</p>
            <div className="flex flex-col gap-2">
              <Button asChild><Link href="/auth/login">Back to sign in</Link></Button>
              <Button asChild variant="outline"><Link href="/">Go home</Link></Button>
            </div>
          </div>
        )}
        {state === "success" && (
          <div className="flex flex-col items-center gap-4">
            <Spinner className="size-8" />
            <p className="text-muted-foreground text-xs">
              If you are not redirected,{" "}
              <Link href="/" className="underline hover:text-foreground text-foreground">click here</Link>.
            </p>
          </div>
        )}
      </div>
    </AuthShell>
  );
}

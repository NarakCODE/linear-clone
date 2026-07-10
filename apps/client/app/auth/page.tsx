import { Chrome, Github } from "lucide-react";
import Link from "next/link";

import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AuthPage() {
  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to continue to your project workspace."
      footer={
        <p>
          Don&apos;t have an account?{" "}
          <Link className="font-medium text-foreground underline underline-offset-4" href="/auth/register">
            Create an account
          </Link>
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Button type="button" variant="outline" className="w-full">
            <Github aria-hidden="true" data-icon="inline-start" />
            GitHub
          </Button>
          <Button type="button" variant="outline" className="w-full">
            <Chrome aria-hidden="true" data-icon="inline-start" />
            Google
          </Button>
        </div>

        <form action="/auth" className="flex flex-col gap-4" method="get">
          <div className="flex flex-col gap-2">
            <Label htmlFor="auth-email">Email address</Label>
            <Input
              autoComplete="email"
              id="auth-email"
              name="email"
              placeholder="you@example.com"
              required
              type="email"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="auth-password">Password</Label>
              <Link
                className="text-muted-foreground text-xs underline-offset-4 hover:text-foreground hover:underline"
                href="/auth/forgot-password"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              autoComplete="current-password"
              id="auth-password"
              name="password"
              placeholder="Enter your password"
              required
              type="password"
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox id="auth-remember" name="remember" />
            <Label className="font-normal" htmlFor="auth-remember">
              Remember me for 30 days
            </Label>
          </div>

          <Button className="w-full" type="submit">
            Sign in
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}

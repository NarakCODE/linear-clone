"use client";

import Link from "next/link";

import { AuthShell } from "../_components/auth-shell";
import { LoginForm } from "../_components/login-form";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

function GoogleLogo() {
  return (
    <svg
      className="inline-block size-lg shrink-0 align-sub text-inherit"
      fill="none"
      height="1.2em"
      viewBox="0 0 16 16"
      width="1.2em"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath="url(#ga)">
        <path d="M15.6823 8.18368C15.6823 7.63986 15.6382 7.0931 15.5442 6.55811H7.99829V9.63876H12.3194C12.1401 10.6323 11.564 11.5113 10.7203 12.0698V14.0687H13.2983C14.8122 12.6753 15.6823 10.6176 15.6823 8.18368Z" fill="#4285F4" />
        <path d="M7.99812 16C10.1558 16 11.9753 15.2915 13.3011 14.0687L10.7231 12.0698C10.0058 12.5578 9.07988 12.8341 8.00106 12.8341C5.91398 12.8341 4.14436 11.426 3.50942 9.53296H0.849121V11.5936C2.2072 14.295 4.97332 16 7.99812 16Z" fill="#34A853" />
        <path d="M3.50665 9.53295C3.17154 8.53938 3.17154 7.4635 3.50665 6.46993V4.4093H0.849292C-0.285376 6.66982 -0.285376 9.33306 0.849292 11.5936L3.50665 9.53295Z" fill="#FBBC04" />
        <path d="M7.99812 3.16589C9.13867 3.14825 10.241 3.57743 11.067 4.36523L13.3511 2.0812C11.9048 0.723121 9.98526 -0.0235266 7.99812 -1.02057e-05C4.97332 -1.02057e-05 2.2072 1.70493 0.849121 4.40932L3.50648 6.46995C4.13848 4.57394 5.91104 3.16589 7.99812 3.16589Z" fill="#EA4335" />
      </g>
      <defs>
        <clipPath id="ga">
          <rect fill="white" height="16" width="15.6825" />
        </clipPath>
      </defs>
    </svg>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Log in to Tempo"
      subtitle="Welcome back. Enter your credentials to continue."
    >
      <Button className="w-full gap-3" variant="outline" onClick={() => console.log("Google OAuth")}>
        <GoogleLogo />
        Continue with Google
      </Button>

      <div className="my-7 flex w-full items-center justify-center overflow-hidden">
        <Separator />
        <span className="px-2 text-muted-foreground text-sm">OR</span>
        <Separator />
      </div>

      <LoginForm />

      <div className="mt-5 space-y-5">
        <Link
          className="block text-center text-muted-foreground text-sm underline"
          href="/auth/forgot-password"
        >
          Forgot your password?
        </Link>
        <p className="text-center text-sm">
          Don&apos;t have an account?{" "}
          <Link className="text-muted-foreground underline" href="/auth/register">
            Create account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

"use client";

import type { ReactNode } from "react";

import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  children: ReactNode;
  subtitle?: string;
  title: string;
};

function OutlineBorders() {
  return (
    <>
      <div className="absolute inset-x-0 top-0 w-[calc(100%+4rem)] -translate-x-8 border-t max-sm:hidden" />
      <div className="absolute inset-x-0 bottom-0 w-[calc(100%+4rem)] -translate-x-8 border-b max-sm:hidden" />
      <div className="absolute inset-y-0 left-0 h-[calc(100%+4rem)] -translate-y-8 border-s max-sm:hidden" />
      <div className="absolute inset-y-0 right-0 h-[calc(100%+4rem)] -translate-y-8 border-e max-sm:hidden" />
      <div className="absolute inset-x-0 -top-1 w-[calc(100%+3rem)] -translate-x-6 border-t max-sm:hidden" />
      <div className="absolute inset-x-0 -bottom-1 w-[calc(100%+3rem)] -translate-x-6 border-b max-sm:hidden" />
      <div className="absolute inset-y-0 -left-1 h-[calc(100%+3rem)] -translate-y-6 border-s max-sm:hidden" />
      <div className="absolute inset-y-0 -right-1 h-[calc(100%+3rem)] -translate-y-6 border-e max-sm:hidden" />
    </>
  );
}

export function AuthShell({ children, subtitle, title }: AuthShellProps) {
  return (
    <div className="flex h-dvh items-center justify-center">
      <div className="flex h-full w-full">
        <div className="relative m-auto flex w-full max-w-sm flex-col items-center p-8 outline-0 outline-border/40 outline-offset-0.5 sm:outline-2 dark:outline-border/80">
          <OutlineBorders />
          <Logo className="size-9" variant="iconOnly" />
          <p className="mt-4 font-medium text-xl">{title}</p>
          {subtitle && (
            <p className="mt-1 text-center text-muted-foreground text-sm">{subtitle}</p>
          )}
          <div className="mt-6 w-full">{children}</div>
        </div>
        <HeroSide />
      </div>
    </div>
  );
}

function HeroSide() {
  return (
    <div className="relative hidden w-full max-w-2xl grow border-l bg-muted lg:flex">
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full"
        fill="none"
        viewBox="0 0 800 900"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" className="stroke-border/30" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect fill="url(#grid)" height="900" width="800" />

        <g transform="translate(100, 100)">
          <rect className="fill-primary/10" height="48" rx="8" width="140" />
          <rect className="fill-primary/5" height="48" rx="8" width="120" y="64" />
          <rect className="fill-primary/5" height="48" rx="8" width="160" y="128" />
        </g>

        <g transform="translate(320, 100)">
          <rect className="fill-blue-500/10" height="48" rx="8" width="130" />
          <rect className="fill-blue-500/5" height="48" rx="8" width="150" y="64" />
        </g>

        <g transform="translate(530, 100)">
          <rect className="fill-emerald-500/10" height="48" rx="8" width="110" />
          <rect className="fill-emerald-500/5" height="48" rx="8" width="140" y="64" />
          <rect className="fill-emerald-500/5" height="48" rx="8" width="100" y="128" />
        </g>

        <g transform="translate(100, 360)">
          <rect className="fill-amber-500/10" height="48" rx="8" width="150" />
          <rect className="fill-amber-500/5" height="48" rx="8" width="100" y="64" />
          <rect className="fill-amber-500/5" height="48" rx="8" width="180" y="128" />
        </g>

        <g transform="translate(320, 360)">
          <rect className="fill-violet-500/10" height="48" rx="8" width="120" />
          <rect className="fill-violet-500/5" height="48" rx="8" width="160" y="64" />
          <rect className="fill-violet-500/5" height="48" rx="8" width="130" y="128" />
          <rect className="fill-violet-500/5" height="48" rx="8" width="100" y="192" />
        </g>

        <g transform="translate(530, 360)">
          <rect className="fill-rose-500/10" height="48" rx="8" width="140" />
          <rect className="fill-rose-500/5" height="48" rx="8" width="100" y="64" />
        </g>

        <g transform="translate(100, 620)">
          <rect className="fill-cyan-500/10" height="48" rx="8" width="170" />
          <rect className="fill-cyan-500/5" height="48" rx="8" width="130" y="64" />
        </g>

        <g transform="translate(370, 620)">
          <rect className="fill-primary/10" height="48" rx="8" width="140" />
          <rect className="fill-primary/5" height="48" rx="8" width="160" y="64" />
        </g>

        <g opacity="0.15">
          <line className="stroke-foreground" strokeWidth="1" x1="240" x2="320" y1="124" y2="124" />
          <line className="stroke-foreground" strokeWidth="1" x1="450" x2="530" y1="124" y2="124" />
          <line className="stroke-foreground" strokeWidth="1" x1="240" x2="320" y1="384" y2="384" />
          <line className="stroke-foreground" strokeWidth="1" x1="440" x2="530" y1="384" y2="384" />
        </g>
      </svg>

      <div className="absolute inset-x-0 top-[22%] space-y-2 px-12 text-center">
        <Logo className="mx-auto size-12" variant="iconOnly" />
        <p className="font-light text-4xl text-foreground/80 tracking-tight">Tempo</p>
        <p className="text-foreground/50 text-sm">Calm velocity for modern product teams.</p>
      </div>
    </div>
  );
}

export { Logo };

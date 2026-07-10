import { Command } from "lucide-react";
import type { ReactNode } from "react";

type AuthShellProps = {
  children: ReactNode;
  footer?: ReactNode;
  description: string;
  title: string;
};

export function AuthShell({
  children,
  description,
  footer,
  title,
}: AuthShellProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10 sm:px-6">
      <div className="w-full max-w-xs">
        <div className="mb-6 flex justify-center">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Command aria-hidden="true" className="size-5" />
          </div>
        </div>

        <header className="flex flex-col gap-2 text-center">
          <h1 className="font-semibold text-2xl tracking-tight">{title}</h1>
          <p className="text-muted-foreground text-sm">{description}</p>
        </header>

        <div className="mt-8 flex flex-col gap-6">{children}</div>

        {footer ? (
          <div className="mt-6 text-center text-sm">{footer}</div>
        ) : null}
      </div>
    </main>
  );
}

"use client";

import { siGithub, siGoogle } from "simple-icons";

import { SimpleIcon } from "@/components/simple-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type OAuthButtonsProps = {
  className?: string;
  disabled?: boolean;
  isLoading?: { google?: boolean; github?: boolean };
  onGoogleClick: () => void;
  onGithubClick: () => void;
};

export function OAuthButtons({ className, disabled, isLoading, onGoogleClick, onGithubClick }: OAuthButtonsProps) {
  return (
    <div className={cn("grid gap-2 sm:grid-cols-2", className)}>
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={onGoogleClick}
      >
        {isLoading?.google ? (
          <span className="flex items-center gap-2">
            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Connecting...
          </span>
        ) : (
          <>
            <SimpleIcon icon={siGoogle} className="size-4" />
            Continue with Google
          </>
        )}
      </Button>
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={onGithubClick}
      >
        {isLoading?.github ? (
          <span className="flex items-center gap-2">
            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Connecting...
          </span>
        ) : (
          <>
            <SimpleIcon icon={siGithub} className="size-4" />
            Continue with GitHub
          </>
        )}
      </Button>
    </div>
  );
}

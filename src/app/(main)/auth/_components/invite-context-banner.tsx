import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

type InviteContextBannerProps = {
  email: string;
  workspaceName: string;
  workspaceLogo?: string | null;
};

export function InviteContextBanner({ email, workspaceLogo, workspaceName }: InviteContextBannerProps) {
  const initials = workspaceName
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="flex items-center gap-4 p-4">
        <Avatar size="lg" className="shrink-0">
          {workspaceLogo ? (
            <img src={workspaceLogo} alt={workspaceName} className="aspect-square size-full rounded-full object-cover" />
          ) : (
            <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
              {initials}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm">You&apos;ve been invited to</p>
          <p className="truncate font-semibold text-base">{workspaceName}</p>
          <p className="truncate text-muted-foreground text-xs">{email}</p>
        </div>
      </CardContent>
    </Card>
  );
}

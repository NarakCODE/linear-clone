import { cn } from "@/lib/utils";

export function UserAvatar({
  seed,
  size = 32,
  className,
}: {
  seed: string;
  size?: number;
  className?: string;
}) {
  const src = `https://api.dicebear.com/10.x/lorelei/svg?seed=${encodeURIComponent(seed)}&size=${size * 2}`;

  return (
    <img
      src={src}
      alt={seed}
      width={size}
      height={size}
      className={cn("rounded-sm", className)}
    />
  );
}

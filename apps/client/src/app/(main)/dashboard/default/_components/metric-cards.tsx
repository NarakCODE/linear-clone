import { HugeiconsIcon } from "@hugeicons/react";
import {
  AnalyticsDownIcon,
  AnalyticsUpIcon,
  Dollar01Icon,
  UserAdd01Icon,
  UserMultipleIcon,
  WaveIcon,
} from "@hugeicons/core-free-icons";

import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/stats/stat-card";

export function MetricCards() {
  return (
    <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs xl:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <StatCard
        label="Total Revenue"
        icon={<HugeiconsIcon icon={Dollar01Icon} />}
        value="$1,250.00"
        density="default"
        footer={
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>
                <HugeiconsIcon icon={AnalyticsUpIcon} className="size-3" />
                +12.5%
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">Visitors for the last 6 months</p>
          </div>
        }
      />

      <StatCard
        label="New Customers"
        icon={<HugeiconsIcon icon={UserAdd01Icon} />}
        value="1,234"
        density="default"
        footer={
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="destructive">
                <HugeiconsIcon icon={AnalyticsDownIcon} className="size-3" />
                -20%
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">Acquisition needs attention</p>
          </div>
        }
      />

      <StatCard
        label="Active Accounts"
        icon={<HugeiconsIcon icon={UserMultipleIcon} />}
        value="45,678"
        density="default"
        footer={
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>
                <HugeiconsIcon icon={AnalyticsUpIcon} className="size-3" />
                +12.5%
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">Engagement exceeds targets</p>
          </div>
        }
      />

      <StatCard
        label="Growth Rate"
        icon={<HugeiconsIcon icon={WaveIcon} />}
        value="4.5%"
        density="default"
        footer={
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>
                <HugeiconsIcon icon={AnalyticsUpIcon} className="size-3" />
                +4.5%
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">Meets growth projections</p>
          </div>
        }
      />
    </div>
  );
}

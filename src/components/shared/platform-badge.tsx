import { cn } from "@/lib/utils"
import { PLATFORM_CONFIG, type PlatformKey } from "@/lib/constants"

interface PlatformBadgeProps {
  platform: PlatformKey
  isPaywalled?: boolean
  className?: string
}

export function PlatformBadge({ platform, isPaywalled, className }: PlatformBadgeProps) {
  const config = PLATFORM_CONFIG[platform] || PLATFORM_CONFIG.OTHER
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full text-white",
        className
      )}
      style={{ backgroundColor: config.color }}
    >
      {config.name}
      {isPaywalled && <span title="Paywalled">🔒</span>}
    </span>
  )
}

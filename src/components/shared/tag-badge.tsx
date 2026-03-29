import Link from "next/link"
import { cn } from "@/lib/utils"

interface TagBadgeProps {
  name: string
  className?: string
  asLink?: boolean
}

export function TagBadge({ name, className, asLink = true }: TagBadgeProps) {
  const cls = cn(
    "inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors",
    className
  )
  if (asLink) {
    return (
      <Link href={`/tag/${name}`} className={cls}>
        #{name}
      </Link>
    )
  }
  return <span className={cls}>#{name}</span>
}

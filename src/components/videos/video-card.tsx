import Link from "next/link"
import Image from "next/image"
import { Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { PlatformBadge } from "@/components/shared/platform-badge"
import { TagBadge } from "@/components/shared/tag-badge"
import type { Video, Creator, VideoPlatform, Tag } from "@/types"
import type { PlatformKey } from "@/lib/constants"

type VideoCardProps = {
  video: Video & {
    creator?: Pick<Creator, "displayName" | "slug" | "avatar">
    platforms: VideoPlatform[]
    tags: Tag[]
  }
}

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  return `${m}:${String(s).padStart(2, "0")}`
}

export function VideoCard({ video }: VideoCardProps) {
  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-all hover:-translate-y-0.5 h-full flex flex-col">
      {/* Thumbnail */}
      <Link href={`/video/${video.id}`} className="block relative aspect-video bg-muted overflow-hidden shrink-0">
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
            <span className="text-2xl text-primary/40">▶</span>
          </div>
        )}
        {video.duration && (
          <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-mono">
            {formatDuration(video.duration)}
          </span>
        )}
      </Link>

      <CardContent className="p-3 flex flex-col flex-1">
        <Link href={`/video/${video.id}`} className="group/title">
          <h3 className="font-medium text-sm leading-snug line-clamp-2 group-hover/title:text-primary transition-colors mb-1">
            {video.title}
          </h3>
        </Link>

        {video.originalTitle && (
          <p className="text-xs text-muted-foreground mb-1.5 line-clamp-1">
            ↳ {video.originalArtist ? `${video.originalArtist} — ` : ""}{video.originalTitle}
          </p>
        )}

        {video.creator && (
          <Link
            href={`/creator/${video.creator.slug}`}
            className="text-xs text-primary hover:underline font-medium mb-2 line-clamp-1"
          >
            {video.creator.displayName}
          </Link>
        )}

        <div className="flex flex-wrap gap-1 mb-2 mt-auto">
          {video.platforms.slice(0, 3).map((p) => (
            <PlatformBadge key={p.id} platform={p.platform as PlatformKey} isPaywalled={p.isPaywalled} />
          ))}
        </div>

        <div className="flex flex-wrap gap-1">
          {video.tags.slice(0, 3).map((tag) => (
            <TagBadge key={tag.id} name={tag.name} asLink={false} />
          ))}
        </div>

        {video.publishedAt && (
          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {new Date(video.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

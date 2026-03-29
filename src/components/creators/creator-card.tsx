import Link from "next/link"
import Image from "next/image"
import { BadgeCheck, Play } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TagBadge } from "@/components/shared/tag-badge"
import type { Creator, Tag } from "@/types"

type CreatorCardProps = {
  creator: Creator & { tags: Tag[]; _count: { videos: number } }
}

export function CreatorCard({ creator }: CreatorCardProps) {
  return (
    <Link href={`/creator/${creator.slug}`}>
      <Card className="overflow-hidden group hover:shadow-lg transition-all hover:-translate-y-0.5 h-full">
        {/* Banner */}
        <div className="relative h-20 bg-gradient-to-br from-primary/20 to-primary/5">
          {creator.banner && (
            <Image src={creator.banner} alt="" fill className="object-cover" sizes="400px" />
          )}
        </div>

        <CardContent className="p-4 -mt-8">
          {/* Avatar */}
          <div className="relative w-14 h-14 rounded-full border-2 border-background overflow-hidden bg-muted mb-3">
            {creator.avatar ? (
              <Image src={creator.avatar} alt={creator.displayName} fill className="object-cover" sizes="56px" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-lg font-bold text-muted-foreground">
                {creator.displayName[0]}
              </div>
            )}
          </div>

          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors line-clamp-1">
              {creator.displayName}
            </h3>
            {creator.isVerified && <BadgeCheck className="h-4 w-4 text-primary shrink-0" />}
          </div>

          {creator.bio && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{creator.bio}</p>
          )}

          <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
            <span className="flex items-center gap-1">
              <Play className="h-3 w-3" />
              {creator._count.videos} videos
            </span>
            {creator.subscriberCount && (
              <span>{(creator.subscriberCount / 1000).toFixed(0)}K subs</span>
            )}
            {creator.country && <span>{creator.country}</span>}
          </div>

          <div className="flex flex-wrap gap-1">
            {creator.tags.slice(0, 3).map((tag) => (
              <TagBadge key={tag.id} name={tag.name} asLink={false} />
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

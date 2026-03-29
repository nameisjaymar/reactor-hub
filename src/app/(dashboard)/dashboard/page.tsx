import { getServerSession } from "next-auth"
import Link from "next/link"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { VideoCard } from "@/components/videos/video-card"
import { ButtonLink } from "@/components/ui/button-link"
import type { Tag, Video, VideoPlatform } from "@/types"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const creator = session?.user.id
    ? await prisma.creator.findUnique({
        where: { userId: session.user.id },
        include: { _count: { select: { videos: true } } },
      })
    : null

  const recentVideos = creator
    ? await prisma.video.findMany({
        where: { creatorId: creator.id },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: { platforms: true, tags: true },
      })
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {session?.user.name?.split(" ")[0]} 👋</h1>
        <p className="text-muted-foreground mt-1">Manage your reactor profile and content.</p>
      </div>

      {!creator ? (
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-semibold mb-2">Set up your creator profile</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Create your public profile to start sharing your reaction content with fans.
          </p>
          <ButtonLink href="/dashboard/profile">Set Up Profile →</ButtonLink>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Total Videos", value: creator._count.videos },
              { label: "Total Views", value: 0 },
              { label: "Platform Links", value: 0 },
            ].map((s) => (
              <div key={s.label} className="bg-card border border-border rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-primary">{s.value.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/dashboard/videos/new">+ Add Video</ButtonLink>
            <ButtonLink href="/dashboard/videos" variant="outline">Manage Videos</ButtonLink>
            <ButtonLink href="/dashboard/profile" variant="outline">Edit Profile</ButtonLink>
            <ButtonLink href={`/creator/${creator.slug}`} variant="ghost">View Public Profile →</ButtonLink>
          </div>

          {/* Recent videos */}
          {recentVideos.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">Recent Videos</h2>
                <Link href="/dashboard/videos" className="text-sm text-primary hover:underline">View all</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {recentVideos.map((v) => (
                  <VideoCard
                    key={v.id}
                    video={v as Video & { platforms: VideoPlatform[]; tags: Tag[] }}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

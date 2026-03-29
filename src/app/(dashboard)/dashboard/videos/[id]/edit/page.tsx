import { notFound } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { VideoForm } from "@/components/dashboard/video-form"
import type { Video, VideoPlatform, Tag } from "@/types"

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditVideoPage({ params }: Props) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  const creator = session?.user.id
    ? await prisma.creator.findUnique({ where: { userId: session.user.id } })
    : null

  if (!creator) notFound()

  const video = await prisma.video.findFirst({
    where: { id, creatorId: creator.id },
    include: { platforms: true, tags: true },
  })
  if (!video) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Edit Video</h1>
        <p className="text-muted-foreground mt-1 line-clamp-1">{video.title}</p>
      </div>
      <VideoForm initialData={video as Video & { platforms: VideoPlatform[]; tags: Tag[] }} />
    </div>
  )
}

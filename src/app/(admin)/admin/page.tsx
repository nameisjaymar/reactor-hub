import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions)

  const [totalCreators, totalVideos, totalTags, totalUsers, recentCreators] = await Promise.all([
    prisma.creator.count(),
    prisma.video.count(),
    prisma.tag.count(),
    prisma.user.count(),
    prisma.creator.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { _count: { select: { videos: true } } },
    }),
  ])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome, {session?.user.name}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Creators", value: totalCreators },
          { label: "Videos", value: totalVideos },
          { label: "Tags", value: totalTags },
          { label: "Users", value: totalUsers },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-primary">{s.value.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div>
        <h2 className="font-semibold mb-3">Recently Registered Creators</h2>
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Slug</th>
                <th className="px-4 py-3 text-left font-medium">Videos</th>
                <th className="px-4 py-3 text-left font-medium">Verified</th>
                <th className="px-4 py-3 text-left font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentCreators.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{c.displayName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.slug}</td>
                  <td className="px-4 py-3">{c._count.videos}</td>
                  <td className="px-4 py-3">{c.isVerified ? "✓" : "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

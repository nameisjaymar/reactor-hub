import Link from "next/link"
import { prisma } from "@/lib/prisma"

export default async function TagsPage() {
  const tags = await prisma.tag.findMany({
    include: { _count: { select: { videos: true, creators: true } } },
    orderBy: { name: "asc" },
  })

  const byCategory: Record<string, typeof tags> = {}
  for (const tag of tags) {
    const cat = tag.category || "other"
    if (!byCategory[cat]) byCategory[cat] = []
    byCategory[cat].push(tag)
  }

  return (
    <div className="container max-w-screen-xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Browse by Tag</h1>
      <p className="text-muted-foreground mb-8">{tags.length} tags across all content</p>

      {Object.entries(byCategory).sort().map(([category, categoryTags]) => (
        <section key={category} className="mb-8">
          <h2 className="text-lg font-semibold capitalize mb-4 border-b border-border pb-2">
            {category.replace(/-/g, " ")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {categoryTags.map((tag) => (
              <Link
                key={tag.id}
                href={`/tag/${tag.name}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/80 text-secondary-foreground text-sm transition-colors"
              >
                #{tag.name}
                <span className="text-xs text-muted-foreground">{tag._count.videos}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

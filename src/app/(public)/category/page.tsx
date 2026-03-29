import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { getCategories } from "@/lib/data"

export default async function CategoriesPage() {
  const categories = await getCategories()

  const counts = await Promise.all(
    categories.map(async (cat) => ({
      category: cat,
      creators: await prisma.creator.count({ where: { videos: { some: { category: cat.name } } } }),
      videos: await prisma.video.count({ where: { category: cat.name, isPublic: true } }),
    }))
  )

  return (
    <div className="container max-w-screen-xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Browse by Category</h1>
      <p className="text-muted-foreground mb-8">Explore reaction content by type</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {counts.map(({ category, creators, videos }) => (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className="group bg-card border border-border rounded-xl p-6 hover:border-primary/50 hover:shadow-md transition-all"
          >
            <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">{category.name}</h3>
            <p className="text-sm text-muted-foreground">{videos} videos</p>
            <p className="text-xs text-muted-foreground">{creators} creators</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

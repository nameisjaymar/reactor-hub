import { cache } from "react"
import { prisma } from "@/lib/prisma"

export const getCategories = cache(async () => {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      genres: { orderBy: { sortOrder: "asc" } },
    },
  })
})

export const getCategoryBySlug = cache(async (slug: string) => {
  return prisma.category.findUnique({
    where: { slug },
    include: {
      genres: { orderBy: { sortOrder: "asc" } },
    },
  })
})

export const getCategoryNames = cache(async () => {
  const cats = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true, image: true },
  })
  return cats
})

export const getGenresForCategory = cache(async (categoryName: string) => {
  const cat = await prisma.category.findUnique({
    where: { name: categoryName },
    include: { genres: { orderBy: { sortOrder: "asc" } } },
  })
  return cat?.genres ?? []
})

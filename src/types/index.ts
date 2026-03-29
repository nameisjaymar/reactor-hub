import type { Creator, Video, VideoPlatform, Tag, Platform, Category, Genre } from "@prisma/client"

// Extended types with relations
export type CreatorWithRelations = Creator & {
  videos: VideoWithRelations[]
  tags: Tag[]
  _count?: {
    videos: number
  }
}

export type VideoWithRelations = Video & {
  creator: Creator
  platforms: VideoPlatform[]
  tags: Tag[]
}

export type VideoWithPlatforms = Video & {
  platforms: VideoPlatform[]
  tags: Tag[]
}

export type CreatorWithCount = Creator & {
  _count: {
    videos: number
  }
  tags: Tag[]
}

// API response types
export type PaginatedResponse<T> = {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Search params
export type SearchParams = {
  q?: string
  category?: string
  genre?: string
  platform?: Platform
  tag?: string
  paywall?: "free" | "paywalled" | "all"
  language?: string
  country?: string
  sort?: string
  page?: string
  limit?: string
}

// Stats
export type SiteStats = {
  totalCreators: number
  totalVideos: number
  totalPlatforms: number
  totalTags: number
}

export type CategoryWithGenres = Category & {
  genres: Genre[]
}

export type { Creator, Video, VideoPlatform, Tag, Platform, Category, Genre }

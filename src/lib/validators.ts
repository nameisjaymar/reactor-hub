import { z } from "zod/v4"

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const creatorProfileSchema = z.object({
  displayName: z.string().min(2, "Display name must be at least 2 characters"),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  bio: z.string().max(500).optional(),
  avatar: z.url().optional().or(z.literal("")),
  banner: z.url().optional().or(z.literal("")),
  country: z.string().optional(),
  language: z.string().optional(),
  youtubeUrl: z.url().optional().or(z.literal("")),
  youtubeHandle: z.string().optional(),
  patreonUrl: z.url().optional().or(z.literal("")),
  rumbleUrl: z.url().optional().or(z.literal("")),
  odyseeUrl: z.url().optional().or(z.literal("")),
  twitchUrl: z.url().optional().or(z.literal("")),
  twitterUrl: z.url().optional().or(z.literal("")),
  instagramUrl: z.url().optional().or(z.literal("")),
  tiktokUrl: z.url().optional().or(z.literal("")),
  websiteUrl: z.url().optional().or(z.literal("")),
})

export const videoSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  originalTitle: z.string().optional(),
  originalArtist: z.string().optional(),
  originalUrl: z.string().optional(),
  category: z.string().optional(),
  genre: z.string().optional(),
  publishedAt: z.string().optional(),
  duration: z.number().int().positive().optional(),
  tags: z.array(z.string()).optional(),
  platforms: z
    .array(
      z.object({
        platform: z.enum(["YOUTUBE", "PATREON", "RUMBLE", "ODYSEE", "TWITCH", "OTHER"]),
        url: z.url("Invalid platform URL"),
        isPaywalled: z.boolean().default(false),
        label: z.string().optional(),
      })
    )
    .min(1, "At least one platform is required"),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type CreatorProfileInput = z.infer<typeof creatorProfileSchema>
export type VideoInput = z.infer<typeof videoSchema>

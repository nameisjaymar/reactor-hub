export const PLATFORM_CONFIG = {
  YOUTUBE: {
    name: "YouTube",
    color: "#FF0000",
    bgClass: "bg-red-600",
    textClass: "text-red-500",
    icon: "youtube",
  },
  PATREON: {
    name: "Patreon",
    color: "#FF424D",
    bgClass: "bg-orange-500",
    textClass: "text-orange-400",
    icon: "heart",
  },
  RUMBLE: {
    name: "Rumble",
    color: "#85C742",
    bgClass: "bg-green-600",
    textClass: "text-green-500",
    icon: "play",
  },
  ODYSEE: {
    name: "Odysee",
    color: "#EF1970",
    bgClass: "bg-pink-600",
    textClass: "text-pink-500",
    icon: "tv",
  },
  TWITCH: {
    name: "Twitch",
    color: "#9146FF",
    bgClass: "bg-purple-600",
    textClass: "text-purple-500",
    icon: "twitch",
  },
  OTHER: {
    name: "Other",
    color: "#6B7280",
    bgClass: "bg-gray-600",
    textClass: "text-gray-500",
    icon: "globe",
  },
} as const

export type PlatformKey = keyof typeof PLATFORM_CONFIG

export const CATEGORIES = [
  "Music",
  "Movies",
  "Anime",
  "TV Shows",
  "Documentary",
  "Comedy",
  "Gaming",
  "Sports",
] as const

export const GENRES: Record<string, string[]> = {
  Music: ["Metal", "K-Pop", "Rock", "Pop", "Hip-Hop", "Classical", "R&B", "Jazz", "Country", "Electronic"],
  Movies: ["Action", "Horror", "Sci-Fi", "Drama", "Comedy", "Thriller", "Fantasy", "Animation"],
  Anime: ["Shonen", "Seinen", "Shojo", "Isekai", "Mecha", "Slice of Life"],
  "TV Shows": ["Drama", "Comedy", "Sci-Fi", "Fantasy", "Crime", "Reality"],
  Documentary: ["Nature", "History", "Science", "True Crime", "Music"],
  Comedy: ["Stand-Up", "Sketch", "Improv"],
  Gaming: ["RPG", "FPS", "Strategy", "Indie", "Horror"],
  Sports: ["Football", "Basketball", "MMA", "Wrestling", "Soccer"],
}

export const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "most-views", label: "Most Views" },
  { value: "name-asc", label: "Name A-Z" },
  { value: "name-desc", label: "Name Z-A" },
] as const

export const ITEMS_PER_PAGE = 24

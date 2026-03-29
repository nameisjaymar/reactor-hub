-- Enable pg_trgm extension for fuzzy search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Add generated tsvector column to Creator
ALTER TABLE "Creator" ADD COLUMN IF NOT EXISTS "searchVector" tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce("displayName", '')), 'A') ||
    setweight(to_tsvector('english', coalesce("bio", '')), 'B') ||
    setweight(to_tsvector('english', coalesce("country", '')), 'C') ||
    setweight(to_tsvector('english', coalesce("language", '')), 'C')
  ) STORED;

-- Add generated tsvector column to Video
ALTER TABLE "Video" ADD COLUMN IF NOT EXISTS "searchVector" tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce("title", '')), 'A') ||
    setweight(to_tsvector('english', coalesce("originalTitle", '')), 'A') ||
    setweight(to_tsvector('english', coalesce("originalArtist", '')), 'B') ||
    setweight(to_tsvector('english', coalesce("description", '')), 'C') ||
    setweight(to_tsvector('english', coalesce("category", '')), 'D') ||
    setweight(to_tsvector('english', coalesce("genre", '')), 'D')
  ) STORED;

-- GIN indexes for full-text search
CREATE INDEX IF NOT EXISTS "Creator_searchVector_idx" ON "Creator" USING GIN ("searchVector");
CREATE INDEX IF NOT EXISTS "Video_searchVector_idx" ON "Video" USING GIN ("searchVector");

-- Trigram indexes for fuzzy/partial matching
CREATE INDEX IF NOT EXISTS "Creator_displayName_trgm_idx" ON "Creator" USING GIN ("displayName" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Video_title_trgm_idx" ON "Video" USING GIN ("title" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Video_originalTitle_trgm_idx" ON "Video" USING GIN ("originalTitle" gin_trgm_ops);
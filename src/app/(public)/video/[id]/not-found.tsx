import { ButtonLink } from "@/components/ui/button-link"

export default function VideoNotFound() {
  return (
    <div className="container max-w-screen-xl mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-bold mb-4">Video Not Found</h1>
      <p className="text-muted-foreground mb-8">This video doesn&apos;t exist or has been removed.</p>
      <ButtonLink href="/search">Discover Videos</ButtonLink>
    </div>
  )
}

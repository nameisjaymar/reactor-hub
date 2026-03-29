import { ButtonLink } from "@/components/ui/button-link"

export default function CreatorNotFound() {
  return (
    <div className="container max-w-screen-xl mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-bold mb-4">Creator Not Found</h1>
      <p className="text-muted-foreground mb-8">This creator profile doesn&apos;t exist or has been removed.</p>
      <ButtonLink href="/creator">Browse All Creators</ButtonLink>
    </div>
  )
}

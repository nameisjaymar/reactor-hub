import { VideoForm } from "@/components/dashboard/video-form"

export default function NewVideoPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Add Video</h1>
        <p className="text-muted-foreground mt-1">Add a new reaction video to your profile.</p>
      </div>
      <VideoForm />
    </div>
  )
}

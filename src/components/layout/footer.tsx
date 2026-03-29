import Link from "next/link"
import { Tv2 } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background mt-auto">
      <div className="container max-w-screen-2xl px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Tv2 className="h-4 w-4 text-primary" />
            <span className="font-semibold">ReactorHub</span>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link href="/search" className="hover:text-foreground transition-colors">Discover</Link>
            <Link href="/creator" className="hover:text-foreground transition-colors">Creators</Link>
            <Link href="/tag" className="hover:text-foreground transition-colors">Tags</Link>
            <Link href="/category" className="hover:text-foreground transition-colors">Categories</Link>
            <Link href="/register" className="hover:text-foreground transition-colors">Add Your Channel</Link>
          </nav>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} ReactorHub
          </p>
        </div>
      </div>
    </footer>
  )
}

import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Navbar } from "@/components/layout/navbar"
import Link from "next/link"
import { BarChart3, FolderOpen, Layers, Tag, Users } from "lucide-react"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") redirect("/")

  return (
    <>
      <Navbar />
      <div className="flex flex-1">
        <aside className="w-56 shrink-0 border-r border-border/40 min-h-screen hidden md:flex flex-col gap-1 p-3 pt-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">Admin</p>
          {[
            { href: "/admin", label: "Dashboard", icon: BarChart3 },
            { href: "/admin/creators", label: "Creators", icon: Users },
            { href: "/admin/categories", label: "Categories", icon: FolderOpen },
            { href: "/admin/genres", label: "Genres", icon: Layers },
            { href: "/admin/tags", label: "Tags", icon: Tag },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent transition-colors"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </aside>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </>
  )
}

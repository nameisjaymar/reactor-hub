"use client"

import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { BarChart3, FilePlus, FileText, LayoutDashboard, ShieldCheck, Upload, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { ButtonLink } from "@/components/ui/button-link"

const creatorItems = [
  { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/dashboard/videos", label: "My Videos", icon: FileText },
  { href: "/dashboard/videos/new", label: "Add Video", icon: FilePlus },
  { href: "/dashboard/videos/import", label: "Import CSV", icon: Upload },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [hasCreator, setHasCreator] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function check() {
      try {
        const r = await fetch("/api/dashboard/profile")
        if (r.ok) {
          const data = await r.json()
          setHasCreator(!!data?.id)
        }
      } catch {
        // ignore
      } finally {
        setLoading(false)
      }
    }
    if (session) check()
    else setLoading(false)
  }, [session])

  const isAdmin = session?.user?.role === "ADMIN"

  return (
    <aside className="w-56 shrink-0 border-r border-border/40 min-h-screen hidden md:flex flex-col gap-1 p-3 pt-6">
      {/* Overview — always shown */}
      <ButtonLink
        href="/dashboard"
        variant={pathname === "/dashboard" ? "secondary" : "ghost"}
        className={cn("justify-start gap-2 h-9 w-full", pathname === "/dashboard" && "font-medium")}
      >
        <LayoutDashboard className="h-4 w-4 shrink-0" />
        Overview
      </ButtonLink>

      {/* Admin link */}
      {isAdmin && (
        <>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mt-4 mb-2">Admin</p>
          <ButtonLink
            href="/admin"
            variant={pathname.startsWith("/admin") ? "secondary" : "ghost"}
            className={cn("justify-start gap-2 h-9 w-full", pathname.startsWith("/admin") && "font-medium")}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Admin Panel
          </ButtonLink>
        </>
      )}

      {/* Creator section — only if user has a creator profile */}
      {!loading && hasCreator && (
        <>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mt-4 mb-2">Creator</p>
          {creatorItems.map((item) => {
            const active = pathname.startsWith(item.href)
            return (
              <ButtonLink
                key={item.href}
                href={item.href}
                variant={active ? "secondary" : "ghost"}
                className={cn("justify-start gap-2 h-9 w-full", active && "font-medium")}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </ButtonLink>
            )
          })}
        </>
      )}

      <div className="mt-auto border-t border-border/40 pt-3">
        <ButtonLink
          href="/"
          variant="ghost"
          className="justify-start gap-2 h-9 w-full text-muted-foreground"
        >
          <BarChart3 className="h-4 w-4" />
          View Site
        </ButtonLink>
      </div>
    </aside>
  )
}

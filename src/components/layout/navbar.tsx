"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Menu, Search, Tv2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Discover" },
  { href: "/creator", label: "Creators" },
  { href: "/tag", label: "Tags" },
  { href: "/category", label: "Categories" },
]

export function Navbar() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [mobileOpen, setMobileOpen] = useState(false)

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center gap-4 px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <Tv2 className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">ReactorHub</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 ml-2">
          {NAV_LINKS.map((l) => (
            <ButtonLink key={l.href} href={l.href} variant="ghost" size="sm">
              {l.label}
            </ButtonLink>
          ))}
        </nav>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 flex max-w-xs ml-auto mr-2 hidden sm:flex">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search creators, videos…"
              className="pl-9 h-8 text-sm"
            />
          </div>
        </form>

        <div className="flex items-center gap-1 ml-auto md:ml-0">
          <ThemeToggle />
          <UserMenu />

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className="md:hidden p-2 rounded-md hover:bg-muted transition-colors" aria-label="Toggle menu">
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <div className="flex flex-col gap-1 mt-4">
                {NAV_LINKS.map((l) => (
                  <ButtonLink key={l.href} href={l.href} variant="ghost" className="justify-start" onClick={() => setMobileOpen(false)}>
                    {l.label}
                  </ButtonLink>
                ))}
                <form onSubmit={handleSearch} className="mt-4 flex gap-2">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search…"
                    className="text-sm"
                  />
                  <Button type="submit" size="sm" onClick={() => setMobileOpen(false)}>
                    <Search className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface CsvRow {
  title: string
  originalArtist: string
  originalTitle: string
  category: string
  genre: string
  youtubeUrl: string
  patreonUrl: string
  tags: string
}

function parseCsv(text: string): CsvRow[] {
  const lines = text.trim().split("\n")
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""))
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""))
    return Object.fromEntries(headers.map((h, i) => [h, values[i] || ""])) as unknown as CsvRow
  })
}

const TEMPLATE = `title,originalArtist,originalTitle,category,genre,youtubeUrl,patreonUrl,tags
My Reaction to Ghost Love Score,Nightwish,Ghost Love Score,Music,Metal,https://youtube.com/watch?v=example,,metal first-time-listen`

export default function ImportPage() {
  const [preview, setPreview] = useState<CsvRow[]>([])
  const [importing, setImporting] = useState(false)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const rows = parseCsv(ev.target?.result as string)
        setPreview(rows)
      } catch {
        toast.error("Failed to parse CSV")
      }
    }
    reader.readAsText(file)
  }

  async function handleImport() {
    if (!preview.length) return
    setImporting(true)
    let success = 0
    let failed = 0

    for (const row of preview) {
      const platforms = []
      if (row.youtubeUrl) platforms.push({ platform: "YOUTUBE", url: row.youtubeUrl, isPaywalled: false })
      if (row.patreonUrl) platforms.push({ platform: "PATREON", url: row.patreonUrl, isPaywalled: true })

      const res = await fetch("/api/dashboard/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: row.title,
          originalArtist: row.originalArtist,
          originalTitle: row.originalTitle,
          category: row.category,
          genre: row.genre,
          tags: row.tags ? row.tags.split(/\s+/) : [],
          platforms: platforms.length ? platforms : [{ platform: "OTHER", url: "#", isPaywalled: false }],
        }),
      })
      if (res.ok) success++
      else failed++
    }

    setImporting(false)
    toast.success(`Imported ${success} video${success !== 1 ? "s" : ""}${failed > 0 ? ` (${failed} failed)` : ""}`)
    setPreview([])
  }

  function downloadTemplate() {
    const blob = new Blob([TEMPLATE], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "reactorhub-import-template.csv"
    a.click()
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Bulk Import</h1>
        <p className="text-muted-foreground mt-1">Upload a CSV file to add multiple videos at once.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Upload CSV</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button type="button" variant="outline" size="sm" onClick={downloadTemplate}>
              Download Template
            </Button>
            <ButtonLink href="/dashboard/videos" variant="ghost" size="sm">← Back to Videos</ButtonLink>
          </div>
          <p className="text-xs text-muted-foreground">
            CSV columns: title, originalArtist, originalTitle, category, genre, youtubeUrl, patreonUrl, tags (space-separated)
          </p>
          <input type="file" accept=".csv,text/csv" onChange={handleFile}
            className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:cursor-pointer" />
        </CardContent>
      </Card>

      {preview.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Preview ({preview.length} rows)</CardTitle>
              <Button onClick={handleImport} disabled={importing}>
                {importing ? "Importing…" : `Import ${preview.length} Videos`}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    {["title", "originalArtist", "category", "youtubeUrl"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left font-medium text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.slice(0, 10).map((row, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="px-3 py-2 max-w-xs truncate">{row.title}</td>
                      <td className="px-3 py-2">{row.originalArtist}</td>
                      <td className="px-3 py-2">{row.category}</td>
                      <td className="px-3 py-2 max-w-xs truncate text-muted-foreground">{row.youtubeUrl}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {preview.length > 10 && <p className="text-xs text-muted-foreground mt-2 px-3">…and {preview.length - 10} more rows</p>}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

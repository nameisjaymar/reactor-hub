"use client"

import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface GenreRow {
  id: string
  name: string
  slug: string
  sortOrder: number
  categoryId: string
  category: { id: string; name: string }
  videoCount: number
}

interface CategoryOption {
  id: string
  name: string
}

export default function AdminGenresPage() {
  const [genres, setGenres] = useState<GenreRow[]>([])
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [loading, setLoading] = useState(true)
  const [filterCat, setFilterCat] = useState("")
  const [editing, setEditing] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: "", categoryId: "", sortOrder: 0 })

  async function loadCategories() {
    const r = await fetch("/api/categories")
    const data = await r.json()
    setCategories(data)
  }

  async function loadGenres() {
    setLoading(true)
    const url = filterCat ? `/api/admin/genres?categoryId=${filterCat}` : "/api/admin/genres"
    const r = await fetch(url)
    const data = await r.json()
    setGenres(data)
    setLoading(false)
  }

  useEffect(() => { loadCategories() }, [])
  useEffect(() => { loadGenres() }, [filterCat])

  function resetForm() {
    setForm({ name: "", categoryId: "", sortOrder: 0 })
    setEditing(null)
    setShowAdd(false)
  }

  function startEdit(g: GenreRow) {
    setEditing(g.id)
    setShowAdd(false)
    setForm({ name: g.name, categoryId: g.categoryId, sortOrder: g.sortOrder })
  }

  async function handleSave() {
    if (!form.name.trim()) { toast.error("Name is required"); return }
    if (!form.categoryId && !editing) { toast.error("Category is required"); return }

    const url = editing ? `/api/admin/genres/${editing}` : "/api/admin/genres"
    const method = editing ? "PUT" : "POST"

    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    if (r.ok) {
      toast.success(editing ? "Genre updated" : "Genre created")
      resetForm()
      loadGenres()
    } else {
      const data = await r.json()
      toast.error(data.error || "Failed")
    }
  }

  async function handleDelete(id: string, name: string, videoCount: number) {
    if (videoCount > 0) {
      toast.error(`Cannot delete "${name}" — ${videoCount} videos use it`)
      return
    }
    if (!confirm(`Delete genre "${name}"?`)) return
    const r = await fetch(`/api/admin/genres/${id}`, { method: "DELETE" })
    if (r.ok) {
      toast.success("Genre deleted")
      setGenres((prev) => prev.filter((g) => g.id !== id))
    } else {
      const data = await r.json()
      toast.error(data.error || "Failed to delete")
    }
  }

  const isFormOpen = showAdd || editing

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manage Genres</h1>
        <Button size="sm" onClick={() => { resetForm(); setShowAdd(true) }} disabled={!!isFormOpen}>
          <Plus className="h-4 w-4 mr-1" /> Add Genre
        </Button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 items-center">
        <label className="text-sm font-medium">Filter by category:</label>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-md border border-border bg-card"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {isFormOpen && (
        <div className="border border-border rounded-lg p-4 bg-card space-y-4">
          <h3 className="font-semibold">{editing ? "Edit Genre" : "New Genre"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Name *</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Metal" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Category *</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-md border border-border bg-card"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Sort Order</label>
              <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave}>{editing ? "Update" : "Create"}</Button>
            <Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Genre</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Videos</th>
                <th className="px-4 py-3 text-left font-medium">Order</th>
                <th className="px-4 py-3 text-left font-medium w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {genres.map((g) => (
                <tr key={g.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{g.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{g.category.name}</td>
                  <td className="px-4 py-3">{g.videoCount}</td>
                  <td className="px-4 py-3 text-muted-foreground">{g.sortOrder}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => startEdit(g)}
                        className="p-1.5 rounded hover:bg-muted transition-colors" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(g.id, g.name, g.videoCount)}
                        className="p-1.5 rounded hover:bg-destructive/10 text-destructive transition-colors" title="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {genres.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">No genres found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

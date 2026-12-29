import { useEffect, useState } from 'react'
import { Tag, X } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { Input } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'

export default function AdminCategories() {
  const toast = useToast()
  const [categories, setCategories] = useState(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  async function load() {
    setError('')
    try {
      const { categories: data } = await api.get('/categories')
      setCategories(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load categories')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function create(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const createdName = name.trim()
      await api.post('/categories', { name: createdName })
      setName('')
      toast.success(`Category "${createdName}" added.`, { title: 'Category Created' })
      await load()
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not create category'
      toast.error(msg, { title: 'Create Failed' })
    } finally {
      setSaving(false)
    }
  }

  async function remove(id) {
    setBusyId(id)
    try {
      await api.delete(`/categories/${id}`)
      toast.success('Category deleted.', { title: 'Category Removed' })
      await load()
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not delete category'
      toast.error(msg, { title: 'Delete Failed' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Event categories</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Manage the categories organizers can pick when creating events.</p>
      </div>

      <Card>
        <form onSubmit={create} className="flex items-end gap-3">
          <div className="flex-1">
            <Input placeholder="e.g. Trade Show" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <Button type="submit" loading={saving}>
            Add category
          </Button>
        </form>
      </Card>

      {error && <ErrorState message={error} onRetry={load} />}
      {categories === null && !error && <LoadingState />}
      {categories && categories.length === 0 && <EmptyState icon={Tag} title="No categories yet" description="Add your first category above." />}

      {categories && categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Badge key={c._id} tone="neutral" className="pr-1.5">
              {c.name}
              <button
                onClick={() => remove(c._id)}
                disabled={busyId === c._id}
                className="ml-1 rounded-full p-0.5 hover:bg-[var(--color-ink-charcoal)]/10"
                aria-label={`Delete ${c.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

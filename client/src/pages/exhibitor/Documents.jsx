import { useEffect, useRef, useState } from 'react'
import { FileText, Upload, Trash2, X } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function ExhibitorDocuments() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [previewFile, setPreviewFile] = useState(null)
  const fileInputRef = useRef(null)

  async function load() {
    setError('')
    try {
      const { profile: data } = await api.get('/exhibitors/me')
      setProfile(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load documents')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const { profile: updated } = await api.upload('/uploads/exhibitor-document', file)
      setProfile(updated)
      setPreviewFile(null)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not upload document')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function handleFileSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type.startsWith('image/')) {
      setPreviewFile(URL.createObjectURL(file))
    } else {
      setPreviewFile(null)
    }
  }

  async function handleDelete(documentId) {
    setBusyId(documentId)
    try {
      const { profile: updated } = await api.delete(`/uploads/exhibitor-document/${documentId}`)
      setProfile(updated)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete document')
    } finally {
      setBusyId(null)
    }
  }

  if (error && !profile) return <ErrorState message={error} onRetry={load} />
  if (!profile) return <LoadingState />

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Documents</h2>
          <p className="mt-1 text-sm text-white/60">Supporting documents for organizers to review: PDF or image, up to 10 MB.</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/png,image/jpeg,image/webp"
          onChange={(e) => { handleFileSelect(e); handleUpload(e) }}
          className="hidden"
        />
        <Button size="sm" loading={uploading} onClick={() => fileInputRef.current?.click()}>
          <Upload className="h-4 w-4" strokeWidth={2} /> Upload
        </Button>
      </div>

      {error && <p className="text-sm font-medium text-rose-400">{error}</p>}

      {previewFile && (
        <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <button
            onClick={() => setPreviewFile(null)}
            className="absolute right-2 top-2 rounded-full bg-black/40 p-1.5 text-white/60 hover:bg-black/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          <img src={previewFile} alt="Preview" className="h-40 w-full object-contain rounded-lg" loading="lazy" />
        </div>
      )}

      {profile.documents.length === 0 ? (
        <Card>
          <EmptyState icon={FileText} title="No documents yet" description="Upload a file to share it with organizers reviewing your application." />
        </Card>
      ) : (
        <Card padded={false}>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4">
            {profile.documents.map((doc) => (
              <li key={doc._id} className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <a href={doc.url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3 text-sm font-medium text-white hover:underline flex-1">
                  <FileText className="h-4 w-4 shrink-0 text-[#E5DAC8]" strokeWidth={1.75} />
                  <span className="min-w-0 truncate">{doc.name}</span>
                </a>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-white/50">{formatDate(doc.uploadedAt)}</span>
                  <button
                    onClick={() => handleDelete(doc._id)}
                    disabled={busyId === doc._id}
                    className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-400/10"
                    aria-label={`Delete ${doc.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

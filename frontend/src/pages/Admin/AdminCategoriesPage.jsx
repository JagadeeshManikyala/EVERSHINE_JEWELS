import { useEffect, useState } from 'react'
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react'
import { adminApi } from '../../services/jewelleryService'
import { getApiErrorMessage } from '../../services/api'
import { optimizeImageUrl } from '../../utils/formatters'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { ErrorBanner } from '../../components/common/LoadingState'

const EMPTY_CATEGORY = {
  id: null,
  name: '',
  description: '',
  image_url: '',
  image_public_id: '',
  is_active: true,
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_CATEGORY)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadCategories = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await adminApi.getAdminCategories()
      setCategories(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load categories.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const openCreate = () => {
    setForm(EMPTY_CATEGORY)
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (cat) => {
    setForm({
      id: cat.id,
      name: cat.name || '',
      description: cat.description || '',
      image_url: cat.image_url || '',
      image_public_id: cat.image_public_id || '',
      is_active: Boolean(cat.is_active),
    })
    setFormError('')
    setFormOpen(true)
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setFormError('')
    setUploading(true)
    try {
      const uploaded = await adminApi.uploadImage(file, { folder: 'categories' })
      setForm((prev) => ({
        ...prev,
        image_url: uploaded.image_url,
        image_public_id: uploaded.public_id,
      }))
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Failed to upload category image.'))
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.name.trim()) {
      setFormError('Category name is required.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        image_url: form.image_url.trim() || null,
        image_public_id: form.image_public_id.trim() || null,
        is_active: Boolean(form.is_active),
      }
      if (form.id) {
        await adminApi.updateCategory(form.id, payload)
      } else {
        await adminApi.createCategory(payload)
      }
      setFormOpen(false)
      await loadCategories()
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Failed to save category.'))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (cat) => {
    try {
      await adminApi.updateCategory(cat.id, { is_active: !cat.is_active })
      await loadCategories()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update category status.'))
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminApi.deleteCategory(deleteTarget.id)
      setDeleteTarget(null)
      await loadCategories()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete category.'))
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#9A742E] mb-1">
            Taxonomy
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#252525]">
            Category Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#252525] text-white text-sm font-medium rounded-lg hover:bg-[#3a3a3a] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#E5D2A5]" />
          Add Category
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadCategories} />}

      {loading ? (
        <div className="bg-white border border-[#E5D2A5]/60 rounded-xl p-8 text-center text-sm text-[#777777]">
          Loading categories...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white border border-[#E5D2A5]/60 rounded-xl overflow-hidden flex flex-row sm:flex-col"
            >
              <div className="w-24 sm:w-full min-h-[112px] sm:min-h-0 sm:aspect-[16/10] bg-[#F8F5EF] relative shrink-0">
                <img
                  src={optimizeImageUrl(
                    cat.image_url || '/images/samples/necklace-1.svg',
                    600
                  )}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
                <span
                  className={`hidden sm:inline-block absolute top-2.5 right-2.5 px-2.5 py-0.5 text-xs font-medium rounded ${
                    cat.is_active
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-neutral-100 text-neutral-600 border border-neutral-300'
                  }`}
                >
                  {cat.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="p-3.5 sm:p-4 flex-1 min-w-0 flex flex-col justify-between gap-2.5 sm:gap-3">
                <div>
                  <div className="flex items-start sm:items-baseline justify-between gap-2">
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#252525] truncate">
                      {cat.name}
                    </h3>
                    <span
                      className={`sm:hidden shrink-0 px-2 py-0.5 text-[11px] font-medium rounded ${
                        cat.is_active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-neutral-100 text-neutral-600 border border-neutral-300'
                      }`}
                    >
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#9A742E] mt-0.5">
                    {cat.product_count} item{cat.product_count === 1 ? '' : 's'}
                  </p>
                  {cat.description && (
                    <p className="text-xs text-[#777777] mt-1 line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5D2A5]/40">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(cat)}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-medium border border-[#E5D2A5] rounded-lg hover:bg-[#F8F5EF] cursor-pointer"
                  >
                    {cat.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="min-h-[38px] px-3 py-1.5 inline-flex items-center gap-1 text-xs font-medium border border-[#E5D2A5] rounded-lg hover:border-[#C6A15B] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="min-h-[38px] min-w-[38px] p-2 inline-flex items-center justify-center text-red-600 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Category Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-[#E5D2A5]/60 max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E5D2A5]/50">
              <h2 className="font-serif text-2xl font-semibold text-[#252525]">
                {form.id ? 'Edit Category' : 'Add Category'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 text-[#777777] hover:text-[#252525] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Mangalsutras"
                  className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-base sm:text-sm focus:outline-none focus:border-[#C6A15B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-base sm:text-sm focus:outline-none focus:border-[#C6A15B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                  Category Image
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        image_url: e.target.value,
                        image_public_id: '',
                      }))
                    }
                    placeholder="Image URL or upload"
                    className="flex-1 min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-base sm:text-sm focus:outline-none focus:border-[#C6A15B]"
                  />
                  <label className="min-h-[44px] px-4 py-2 inline-flex items-center justify-center gap-1.5 bg-[#F8F5EF] border border-[#C6A15B] text-xs font-medium rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                  className="w-4 h-4 accent-[#C6A15B]"
                />
                <span>Category Active (visible on storefront)</span>
              </label>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-[#E5D2A5]/40">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="min-h-[44px] w-full sm:w-auto px-4 py-2 border border-[#E5D2A5] text-sm rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="min-h-[44px] w-full sm:w-auto px-5 py-2 bg-[#252525] text-white text-sm font-medium rounded-lg hover:bg-[#3a3a3a] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete category "${deleteTarget?.name}"? Categories with assigned products must be emptied first.`}
        confirmLabel="Delete Category"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}

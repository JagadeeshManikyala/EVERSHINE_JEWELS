import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import { adminApi } from '../../services/jewelleryService'
import { getApiErrorMessage } from '../../services/api'
import { formatINR, formatWeightNumber, optimizeImageUrl } from '../../utils/formatters'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { EmptyState, ErrorBanner } from '../../components/common/LoadingState'

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [meta, setMeta] = useState({ page: 1, total: 0, total_pages: 1 })
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [publishedFilter, setPublishedFilter] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    adminApi
      .getAdminCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await adminApi.getAdminProducts({
        search: search.trim() || undefined,
        category_id: categoryId || undefined,
        is_published:
          publishedFilter === '' ? undefined : publishedFilter === 'true',
        page,
        page_size: 15,
      })
      setProducts(data.items || [])
      setMeta(data.meta || { page: 1, total: 0, total_pages: 1 })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load products.'))
    } finally {
      setLoading(false)
    }
  }, [search, categoryId, publishedFilter, page])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const handleTogglePublished = async (product) => {
    try {
      const updated = await adminApi.updateProduct(product.id, {
        is_published: !product.is_published,
      })
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update publish status.'))
    }
  }

  const handleToggleAvailability = async (product) => {
    const nextAvailability =
      product.availability === 'available' ? 'unavailable' : 'available'
    try {
      const updated = await adminApi.updateProduct(product.id, {
        availability: nextAvailability,
      })
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update availability.'))
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminApi.deleteProduct(deleteTarget.id)
      setDeleteTarget(null)
      await loadProducts()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete product.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#9A742E] mb-1">
            Catalogue
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#252525]">
            Product Management
          </h1>
        </div>
        <Link
          to="/admin/products/new"
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#252525] text-white text-sm font-medium rounded-lg hover:bg-[#3a3a3a] transition-colors"
        >
          <Plus className="w-4 h-4 text-[#E5D2A5]" />
          Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5D2A5]/60 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1)
              setSearch(e.target.value)
            }}
            placeholder="Search name or code..."
            className="w-full min-h-[42px] pl-10 pr-4 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-base sm:text-sm focus:outline-none focus:border-[#C6A15B]"
          />
        </div>

        <select
          value={categoryId}
          onChange={(e) => {
            setPage(1)
            setCategoryId(e.target.value)
          }}
          className="min-h-[42px] px-3 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-base sm:text-sm focus:outline-none focus:border-[#C6A15B]"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={publishedFilter}
          onChange={(e) => {
            setPage(1)
            setPublishedFilter(e.target.value)
          }}
          className="min-h-[42px] px-3 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-base sm:text-sm focus:outline-none focus:border-[#C6A15B]"
        >
          <option value="">All Statuses</option>
          <option value="true">Published Only</option>
          <option value="false">Unpublished Only</option>
        </select>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadProducts} />}

      {loading ? (
        <div className="bg-white border border-[#E5D2A5]/60 rounded-xl p-8 text-center text-sm text-[#777777]">
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="No products match your filter"
          description="Add a new jewellery piece or clear your search filters."
          action={
            <Link
              to="/admin/products/new"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#252525] text-white text-sm font-medium rounded-lg"
            >
              <Plus className="w-4 h-4 text-[#E5D2A5]" />
              Add Product
            </Link>
          }
        />
      ) : (
        <div className="bg-white border border-[#E5D2A5]/60 rounded-xl overflow-hidden">
          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-[#E5D2A5]/40">
            {products.map((prod) => {
              const primary =
                prod.images?.find((i) => i.is_primary) || prod.images?.[0]
              return (
                <div key={prod.id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={optimizeImageUrl(
                        primary?.image_url || '/images/samples/necklace-1.svg',
                        160
                      )}
                      alt={prod.name}
                      className="w-16 h-20 rounded-lg object-cover bg-[#F8F5EF] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs text-[#9A742E]">
                          {prod.product_code}
                        </span>
                        {prod.is_featured && (
                          <Star className="w-3.5 h-3.5 text-[#C6A15B] fill-[#C6A15B]" />
                        )}
                      </div>
                      <h3 className="font-medium text-sm text-[#252525] truncate">
                        {prod.name}
                      </h3>
                      <p className="text-xs text-[#777777]">
                        {prod.category?.name} • {prod.gold_purity} •{' '}
                        {formatWeightNumber(prod.weight)}g
                      </p>
                      <p className="text-xs font-medium text-[#252525] mt-0.5">
                        {prod.price !== null ? formatINR(prod.price) : 'No price set'}{' '}
                        {!prod.show_price && prod.price !== null && (
                          <span className="text-[#777777] font-normal">(Hidden)</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePublished(prod)}
                        className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
                          prod.is_published
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                        }`}
                      >
                        {prod.is_published ? 'Published' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(prod)}
                        className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
                          prod.availability === 'available'
                            ? 'bg-[#F8F5EF] text-[#9A742E] border-[#E5D2A5]'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {prod.availability === 'available' ? 'Available' : 'Unavailable'}
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/products/${prod.id}/edit`}
                        className="min-h-[36px] px-3 inline-flex items-center gap-1 text-xs font-medium border border-[#E5D2A5] rounded-lg text-[#252525]"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(prod)}
                        className="min-h-[36px] px-2.5 inline-flex items-center text-red-600 border border-red-200 rounded-lg cursor-pointer"
                        aria-label={`Delete ${prod.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F5EF]/70 text-xs uppercase tracking-wider text-[#777777]">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category / Specs</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Visibility</th>
                  <th className="px-5 py-3">Availability</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D2A5]/40">
                {products.map((prod) => {
                  const primary =
                    prod.images?.find((i) => i.is_primary) || prod.images?.[0]
                  return (
                    <tr key={prod.id} className="hover:bg-[#F8F5EF]/30">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={optimizeImageUrl(
                              primary?.image_url || '/images/samples/necklace-1.svg',
                              160
                            )}
                            alt={prod.name}
                            className="w-11 h-14 rounded object-cover bg-[#F8F5EF] shrink-0"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-[#252525]">
                                {prod.name}
                              </span>
                              {prod.is_featured && (
                                <Star
                                  className="w-3.5 h-3.5 text-[#C6A15B] fill-[#C6A15B]"
                                  title="Featured"
                                />
                              )}
                            </div>
                            <p className="font-mono text-xs text-[#777777]">
                              {prod.product_code}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[#555555]">
                        <p>{prod.category?.name}</p>
                        <p className="text-xs text-[#777777]">
                          {prod.gold_purity} • {formatWeightNumber(prod.weight)} g
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        {prod.price !== null ? (
                          <div>
                            <span className="font-medium text-[#252525]">
                              {formatINR(prod.price)}
                            </span>
                            {!prod.show_price && (
                              <span className="block text-[11px] text-[#777777]">
                                Hidden publicly
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[#777777]">Not set</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => handleTogglePublished(prod)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md border cursor-pointer ${
                            prod.is_published
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                          }`}
                        >
                          {prod.is_published ? (
                            <>
                              <Eye className="w-3 h-3" /> Published
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3" /> Unpublished
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(prod)}
                          className={`px-2.5 py-1 text-xs rounded-md border cursor-pointer ${
                            prod.availability === 'available'
                              ? 'bg-[#F8F5EF] text-[#9A742E] border-[#E5D2A5]'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {prod.availability === 'available' ? 'Available' : 'Unavailable'}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/admin/products/${prod.id}/edit`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E5D2A5] rounded-lg hover:border-[#C6A15B]"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prod)}
                            className="p-1.5 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                            aria-label={`Delete ${prod.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {meta.total_pages > 1 && (
            <div className="px-5 py-3 border-t border-[#E5D2A5]/40 flex items-center justify-between text-xs text-[#777777]">
              <span>
                Page {page} of {meta.total_pages} ({meta.total} products)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 border border-[#E5D2A5] rounded disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 border border-[#E5D2A5] rounded disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}" (${deleteTarget?.product_code})? This will also remove its stored images.`}
        confirmLabel="Delete Product"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

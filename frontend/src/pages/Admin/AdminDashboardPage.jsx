import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  Gem,
  Plus,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { adminApi } from '../../services/jewelleryService'
import { getApiErrorMessage } from '../../services/api'
import { optimizeImageUrl } from '../../utils/formatters'
import { ErrorBanner } from '../../components/common/LoadingState'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await adminApi.getDashboard()
      setStats(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard overview.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-[#EFE9DC] rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="h-24 bg-white border border-[#E5D2A5]/40 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={loadDashboard} />
  }

  const metricCards = [
    { label: 'Total Products', value: stats.total_products, icon: Gem },
    { label: 'Published', value: stats.published_products, icon: Eye },
    { label: 'Unpublished', value: stats.unpublished_products, icon: EyeOff },
    { label: 'Available', value: stats.available_products, icon: CheckCircle2 },
    { label: 'Unavailable', value: stats.unavailable_products, icon: XCircle },
    {
      label: 'Categories',
      value: stats.total_categories,
      sub: `${stats.active_categories} active`,
      icon: FolderKanban,
    },
    { label: 'Featured Pieces', value: stats.featured_products, icon: Sparkles },
    { label: 'New Arrivals', value: stats.new_arrival_products, icon: Sparkles },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#9A742E] mb-1">
            Overview
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#252525]">
            Storefront Dashboard
          </h1>
        </div>
        <Link
          to="/admin/products/new"
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#252525] text-white text-sm font-medium rounded-lg hover:bg-[#3a3a3a] transition-colors"
        >
          <Plus className="w-4 h-4 text-[#E5D2A5]" />
          Add New Product
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {metricCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="bg-white border border-[#E5D2A5]/60 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#777777]">{card.label}</span>
                <Icon className="w-4 h-4 text-[#C6A15B] shrink-0" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-semibold text-[#252525]">
                  {card.value}
                </p>
                {card.sub && <p className="text-[11px] text-[#777777] mt-0.5">{card.sub}</p>}
              </div>
            </div>
          )
        })}
      </div>

      {/* Recently Added Products */}
      <div className="bg-white border border-[#E5D2A5]/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5D2A5]/50 flex items-center justify-between gap-3">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#252525]">
            Recently Added Products
          </h2>
          <Link
            to="/admin/products"
            className="text-xs sm:text-sm font-medium text-[#9A742E] hover:underline"
          >
            Manage All
          </Link>
        </div>

        {stats.recent_products?.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#777777]">
            No products added yet.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-[#E5D2A5]/40">
              {stats.recent_products.map((item) => (
                <div key={item.id} className="p-4 flex items-center gap-3">
                  <img
                    src={optimizeImageUrl(
                      item.primary_image_url || '/images/samples/necklace-1.svg',
                      160
                    )}
                    alt={item.name}
                    className="w-14 h-16 rounded-md object-cover bg-[#F8F5EF] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-[#252525] truncate">{item.name}</p>
                    <p className="text-xs text-[#777777]">
                      {item.product_code} • {item.category_name} • {item.gold_purity}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      <span
                        className={`px-2 py-0.5 text-[10px] rounded ${
                          item.is_published
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {item.is_published ? 'Published' : 'Draft'}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] rounded ${
                          item.availability === 'available'
                            ? 'bg-[#F8F5EF] text-[#9A742E]'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {item.availability}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/admin/products/${item.id}/edit`}
                    className="px-3 py-1.5 text-xs font-medium border border-[#E5D2A5] rounded-lg text-[#252525] hover:border-[#C6A15B]"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8F5EF]/70 text-xs uppercase tracking-wider text-[#777777]">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Code</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Purity</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5D2A5]/40">
                  {stats.recent_products.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8F5EF]/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={optimizeImageUrl(
                              item.primary_image_url || '/images/samples/necklace-1.svg',
                              160
                            )}
                            alt={item.name}
                            className="w-10 h-12 rounded object-cover bg-[#F8F5EF]"
                          />
                          <span className="font-medium text-[#252525]">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-[#555555]">
                        {item.product_code}
                      </td>
                      <td className="px-5 py-3 text-[#555555]">{item.category_name}</td>
                      <td className="px-5 py-3 text-[#555555]">{item.gold_purity}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 text-xs rounded ${
                              item.is_published
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-neutral-100 text-neutral-600'
                            }`}
                          >
                            {item.is_published ? 'Published' : 'Unpublished'}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-xs rounded ${
                              item.availability === 'available'
                                ? 'bg-[#F8F5EF] text-[#9A742E]'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {item.availability}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          to={`/admin/products/${item.id}/edit`}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium border border-[#E5D2A5] rounded-lg hover:border-[#C6A15B]"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

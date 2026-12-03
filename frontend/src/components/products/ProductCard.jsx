import { Link } from 'react-router-dom'
import { formatINR, formatWeightNumber, optimizeImageUrl } from '../../utils/formatters'

export default function ProductCard({ product }) {
  const primaryImage =
    product.images?.find((img) => img.is_primary) || product.images?.[0] || null
  const imageSrc = primaryImage
    ? optimizeImageUrl(primaryImage.image_url, 640)
    : '/images/samples/necklace-1.svg'

  const isAvailable = product.availability === 'available'
  const hasVisiblePrice =
    product.show_price && product.price !== null && product.price !== undefined

  return (
    <article className="group bg-white border border-[#E5D2A5]/50 rounded-lg overflow-hidden flex flex-col transition-colors hover:border-[#C6A15B]">
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#F8F5EF] block"
      >
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 pointer-events-none">
          <span className="px-2 py-0.5 text-[10px] sm:text-xs font-medium tracking-wide bg-white/95 text-[#252525] border border-[#E5D2A5] rounded">
            {product.gold_purity}
          </span>
          <span
            className={`px-2 py-0.5 text-[10px] sm:text-xs font-medium rounded ${
              isAvailable
                ? 'bg-[#252525]/85 text-white'
                : 'bg-neutral-200/95 text-neutral-700'
            }`}
          >
            {isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>
      </Link>

      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#777777]">
            <span className="truncate">{product.category?.name || 'Jewellery'}</span>
            <span className="font-mono shrink-0">{product.product_code}</span>
          </div>

          <Link to={`/products/${product.id}`} className="block">
            <h3 className="font-serif text-base sm:text-xl font-semibold text-[#252525] leading-snug line-clamp-2 group-hover:text-[#9A742E] transition-colors">
              {product.name}
            </h3>
          </Link>

          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 pt-0.5">
            <span className="text-xs text-[#777777]">
              {formatWeightNumber(product.weight)} g
            </span>
            {hasVisiblePrice ? (
              <span className="text-sm sm:text-base font-semibold text-[#252525]">
                {formatINR(product.price)}
              </span>
            ) : (
              <span className="text-[11px] sm:text-xs text-[#9A742E] font-medium">
                Price on Enquiry
              </span>
            )}
          </div>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="w-full min-h-[40px] inline-flex items-center justify-center px-3 py-2 text-xs sm:text-sm font-medium tracking-wide border border-[#C6A15B] text-[#252525] rounded hover:bg-[#C6A15B] hover:text-white transition-colors"
        >
          View Details
        </Link>
      </div>
    </article>
  )
}

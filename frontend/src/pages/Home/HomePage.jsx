import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Gem,
  Headphones,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react'
import { useSettings } from '../../contexts/SettingsContext'
import { storefrontApi } from '../../services/jewelleryService'
import { openGeneralWhatsApp, sanitizeWhatsAppNumber } from '../../services/whatsappService'
import { optimizeImageUrl } from '../../utils/formatters'
import ProductCard from '../../components/products/ProductCard'
import RichStoryText from '../../components/common/RichStoryText'
import { ErrorBanner, ProductGridSkeleton } from '../../components/common/LoadingState'

const WHY_CHOOSE_ITEMS = [
  {
    icon: Award,
    title: 'Quality Jewellery',
    description:
      'Finely finished 18K, 22K, and 24K gold creations crafted with strict purity assurance.',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted Service',
    description:
      'Transparent guidance on weight, craftsmanship, and value for every family milestone.',
  },
  {
    icon: Gem,
    title: 'Elegant Collections',
    description:
      'From heirloom bridal necklaces to lightweight everyday chains, curated with restraint.',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    description:
      'Personal consultation directly via WhatsApp and in-showroom assistance whenever you need.',
  },
]

export default function HomePage() {
  const { settings } = useSettings()
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const featuredIdKey = JSON.stringify(settings?.featured_product_ids || [])
  const featuredCategoryKey = JSON.stringify(settings?.featured_category_ids || [])

  const loadHomeData = async () => {
    setLoading(true)
    setError('')
    try {
      const selectedFeaturedIds = Array.isArray(settings?.featured_product_ids)
        ? settings.featured_product_ids
        : []
      const featuredParams =
        selectedFeaturedIds.length > 0
          ? { ids: selectedFeaturedIds.join(','), page_size: Math.max(4, selectedFeaturedIds.length) }
          : { featured: true, page_size: 4 }

      const [catData, featData, newData] = await Promise.all([
        storefrontApi.getCategories(),
        storefrontApi.getProducts(featuredParams),
        storefrontApi.getProducts({ new_arrival: true, page_size: 4 }),
      ])

      const selectedCategoryIds = Array.isArray(settings?.featured_category_ids)
        ? settings.featured_category_ids
        : []
      let resolvedCategories = catData || []
      if (selectedCategoryIds.length > 0) {
        const picked = selectedCategoryIds
          .map((cid) => resolvedCategories.find((cat) => cat.id === cid))
          .filter(Boolean)
        if (picked.length > 0) {
          resolvedCategories = picked
        }
      }

      setCategories(resolvedCategories)
      setFeatured(featData.items || [])
      setNewArrivals(newData.items || [])
    } catch {
      setError('Could not load collections right now. Please refresh to try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHomeData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featuredIdKey, featuredCategoryKey])

  const bannerImage = optimizeImageUrl(
    settings?.homepage_banner_image_url || '/images/samples/hero-banner.jpg',
    1600
  )
  const bannerTitle = settings?.homepage_banner_title || 'Elegance That Lasts Forever'
  const bannerDescription =
    settings?.homepage_banner_description ||
    'Discover timeless gold jewellery crafted to make every moment special.'
  const bannerButtonText =
    settings?.homepage_banner_button_text || 'Explore Collection'
  const bannerButtonLink =
    settings?.homepage_banner_button_link || '/collections'
  const isExternalBannerLink = /^https?:\/\//i.test(bannerButtonLink)
  const promoTitle =
    settings?.promo_section_title ||
    'Looking for Custom Weights or Today’s Gold Quotation?'
  const promoDescription =
    settings?.promo_section_description ||
    'Connect directly with our showroom team on WhatsApp for design close-ups, pricing details, and personalised bridal appointments.'
  const businessName = settings?.business_name || 'EVERSHINE JEWELS'
  const hasWhatsApp = Boolean(sanitizeWhatsAppNumber(settings?.whatsapp_number))

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#EFE9DC] border-b border-[#E5D2A5]/60 overflow-hidden">
        {/* Desktop Full-Bleed Editorial Layout */}
        <div className="relative max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center min-h-[420px] sm:min-h-[500px] lg:min-h-[580px]">
            {/* Mobile image banner on top for crisp legibility */}
            <div className="md:hidden relative aspect-[16/10] w-full overflow-hidden">
              <img
                src={bannerImage}
                alt={bannerTitle}
                className="w-full h-full object-cover object-right"
              />
            </div>

            {/* Desktop Background Photo */}
            <div className="hidden md:block absolute inset-0">
              <img
                src={bannerImage}
                alt={bannerTitle}
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#F8F5EF]/95 via-[#F8F5EF]/80 to-transparent"
                aria-hidden="true"
              />
            </div>

            {/* Editorial Copy */}
            <div className="relative z-10 md:col-span-7 lg:col-span-6 px-4 sm:px-6 lg:px-8 py-6 sm:py-14 lg:py-20">
              <p className="text-[11px] sm:text-xs font-medium tracking-[0.28em] uppercase text-[#9A742E] mb-2">
                {businessName}
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#252525] leading-[1.08] tracking-tight mb-3 sm:mb-4">
                {bannerTitle}
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-[#555555] leading-relaxed max-w-lg mb-5 sm:mb-7">
                {bannerDescription}
              </p>
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
                {isExternalBannerLink ? (
                  <a
                    href={bannerButtonLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 bg-[#252525] text-white text-sm font-medium tracking-wide rounded-xl sm:rounded-lg hover:bg-[#3a3a3a] transition-colors"
                  >
                    {bannerButtonText}
                    <ArrowRight className="w-4 h-4 text-[var(--color-gold-light)]" />
                  </a>
                ) : (
                  <Link
                    to={bannerButtonLink}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 bg-[#252525] text-white text-sm font-medium tracking-wide rounded-xl sm:rounded-lg hover:bg-[#3a3a3a] transition-colors"
                  >
                    {bannerButtonText}
                    <ArrowRight className="w-4 h-4 text-[var(--color-gold-light)]" />
                  </Link>
                )}
                {hasWhatsApp && (
                  <button
                    type="button"
                    onClick={() => openGeneralWhatsApp(settings)}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 bg-white/95 border border-[#C6A15B] text-[#252525] text-sm font-medium rounded-xl sm:rounded-lg hover:bg-[#F8F5EF] transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C6A15B]" />
                    Enquire on WhatsApp
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Quick Category Pill Bar */}
      {categories.length > 0 && (
        <div className="md:hidden bg-white border-b border-[#E5D2A5]/60 px-4 py-3 overflow-x-auto">
          <div className="flex items-center gap-2 w-max">
            <Link
              to="/collections"
              className="px-3.5 py-2 rounded-full text-xs font-medium bg-[#252525] text-white whitespace-nowrap"
            >
              All Jewellery
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/collections?category=${encodeURIComponent(cat.slug)}`}
                className="px-3.5 py-2 rounded-full text-xs font-medium bg-[#F8F5EF] border border-[#E5D2A5] text-[#252525] whitespace-nowrap active:bg-[#EFE7D6]"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <ErrorBanner message={error} onRetry={loadHomeData} />
        </div>
      )}

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-10">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#9A742E] mb-1.5">
              Curated Categories
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#252525]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#9A742E] transition-colors"
          >
            View All Collections
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg border border-[#E5D2A5]/40 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/5] bg-[#EFE9DC]" />
                <div className="p-3 space-y-2">
                  <div className="h-4 w-20 bg-[#EFE9DC] rounded mx-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/collections?category=${encodeURIComponent(cat.slug)}`}
                className="group bg-white border border-[#E5D2A5]/50 rounded-lg overflow-hidden flex flex-col hover:border-[#C6A15B] transition-colors"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#F8F5EF]">
                  <img
                    src={optimizeImageUrl(
                      cat.image_url || '/images/samples/necklace-1.svg',
                      500
                    )}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-3 text-center flex-1 flex flex-col justify-between gap-1.5">
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#252525]">
                    {cat.name}
                  </h3>
                  <span className="inline-flex items-center justify-center gap-1 text-xs font-medium tracking-wide uppercase text-[#9A742E] group-hover:text-[#252525] transition-colors">
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Collections */}
      <section className="bg-white/70 border-y border-[#E5D2A5]/50 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-10">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#9A742E] mb-1.5">
                Signature Creations
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#252525]">
                Featured Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#9A742E] transition-colors"
            >
              Browse Full Catalogue
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#777777]">
              Featured pieces will appear here once selected by our curators.
            </p>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-10">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#9A742E] mb-1.5">
              Fresh From Our Atelier
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#252525]">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/collections?sort=latest"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#9A742E] transition-colors"
          >
            See Latest Pieces
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : newArrivals.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#777777]">
            New arrivals will be highlighted here soon.
          </p>
        )}
      </section>

      {/* About Us Preview */}
      <section className="bg-white border-y border-[#E5D2A5]/60 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E5D2A5]/70 bg-[#F8F5EF]">
                <img
                  src="/images/samples/atelier-story.svg"
                  alt={`${businessName} Craftsmanship`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs tracking-[0.24em] uppercase text-[#9A742E]">
                About {businessName}
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#252525] leading-tight">
                {settings?.about_title || 'Crafted in Pure Gold, Inspired by Heritage'}
              </h2>
              <RichStoryText
                text={
                  settings?.about_story ||
                  'Every ornament at EVERSHINE JEWELS brings together traditional Indian craftsmanship, meticulous detailing, and timeless gold purity crafted to stay cherished across generations.'
                }
                className="text-sm sm:text-base text-[#555555] leading-relaxed space-y-2"
              />
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 border border-[#C6A15B] text-sm font-medium text-[#252525] rounded-lg hover:bg-[#C6A15B] hover:text-white transition-colors"
                >
                  Discover Our Story
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <p className="text-xs tracking-[0.24em] uppercase text-[#9A742E] mb-2">
            Our Promise
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#252525]">
            Why Choose {businessName}
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="bg-white border border-[#E5D2A5]/60 rounded-xl p-4 sm:p-6 space-y-2.5 sm:space-y-3"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#F8F5EF] border border-[#E5D2A5] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#C6A15B]" strokeWidth={1.7} />
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#252525] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#777777] leading-relaxed">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* WhatsApp CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20">
        <div className="bg-[#252525] text-white rounded-2xl p-7 sm:p-12 border border-[var(--color-gold-primary)]/40 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs tracking-[0.24em] uppercase text-[var(--color-gold-light)]">
              Personal Consultation
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-white">
              {promoTitle}
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              {promoDescription}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0 w-full lg:w-auto">
            {hasWhatsApp ? (
              <button
                type="button"
                onClick={() => openGeneralWhatsApp(settings)}
                style={{ backgroundColor: 'var(--color-gold-primary)' }}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3 text-[#252525] text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                Chat on WhatsApp
              </button>
            ) : (
              <Link
                to="/contact"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3 bg-[#C6A15B] text-[#252525] text-sm font-semibold rounded-lg hover:bg-[#E5D2A5] transition-colors"
              >
                Visit Contact Page
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

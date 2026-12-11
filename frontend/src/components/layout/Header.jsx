import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, MessageCircle, X } from 'lucide-react'
import { useSettings } from '../../contexts/SettingsContext'
import { openGeneralWhatsApp, sanitizeWhatsAppNumber } from '../../services/whatsappService'
import BrandMark from '../common/BrandMark'

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Collections', to: '/collections' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
]

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { settings } = useSettings()
  const hasWhatsApp = Boolean(sanitizeWhatsAppNumber(settings?.whatsapp_number))

  const handleWhatsAppClick = () => {
    openGeneralWhatsApp(settings)
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5D2A5]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 text-[#252525] hover:text-[#C6A15B] rounded-lg cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" strokeWidth={1.7} />
          </button>

          {/* Brand Logo */}
          <Link to="/" className="min-w-0">
            <BrandMark
              logoUrl={settings?.logo_url}
              businessName={settings?.business_name || 'EVERSHINE JEWELS'}
              tagline={settings?.tagline}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm tracking-[0.06em] uppercase transition-colors py-1 border-b-2 ${
                    isActive
                      ? 'text-[#252525] font-medium border-[var(--color-gold-primary)]'
                      : 'text-[#777777] hover:text-[#252525] border-transparent'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* WhatsApp Header Action */}
          <div className="flex items-center gap-2 shrink-0">
            {hasWhatsApp ? (
              <button
                type="button"
                onClick={handleWhatsAppClick}
                aria-label="Contact us on WhatsApp"
                className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3 sm:px-4 py-2 rounded-full bg-[#F8F5EF] border border-[#E5D2A5] text-[#252525] hover:bg-[#C6A15B] hover:text-white hover:border-[#C6A15B] transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                <span className="hidden sm:inline text-xs font-medium tracking-wide uppercase">
                  WhatsApp
                </span>
              </button>
            ) : (
              <Link
                to="/contact"
                aria-label="Contact EVERSHINE JEWELS"
                className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3 sm:px-4 py-2 rounded-full bg-[#F8F5EF] border border-[#E5D2A5] text-[#252525] hover:bg-[#C6A15B] hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                <span className="hidden sm:inline text-xs font-medium tracking-wide uppercase">
                  Enquire
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-[82%] max-w-xs bg-[#F8F5EF] shadow-xl flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E5D2A5]">
                <BrandMark
                  logoUrl={settings?.logo_url}
                  businessName={settings?.business_name || 'EVERSHINE JEWELS'}
                  tagline={settings?.tagline}
                  compact
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-[#252525] hover:text-[#C6A15B] rounded-lg cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1.5" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `px-3.5 py-3 rounded-lg text-base transition-colors ${
                        isActive
                          ? 'bg-white text-[#252525] font-medium border border-[#E5D2A5]'
                          : 'text-[#252525]/80 hover:bg-white/70'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E5D2A5] space-y-3">
              {hasWhatsApp && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleWhatsAppClick()
                  }}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#252525] text-white rounded-lg text-sm font-medium hover:bg-[#3a3a3a] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#E5D2A5]" />
                  Chat on WhatsApp
                </button>
              )}
              {settings?.business_hours && (
                <p className="text-xs text-[#777777] leading-relaxed">
                  {settings.business_hours}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

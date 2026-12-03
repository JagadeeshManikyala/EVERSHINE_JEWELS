import { Link } from 'react-router-dom'
import { Clock, Facebook, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useSettings } from '../../contexts/SettingsContext'
import { openGeneralWhatsApp, sanitizeWhatsAppNumber } from '../../services/whatsappService'
import BrandMark from '../common/BrandMark'

export default function Footer() {
  const { settings } = useSettings()
  const whatsappDigits = sanitizeWhatsAppNumber(settings?.whatsapp_number)
  const businessName = settings?.business_name || 'EVERSHINE JEWELS'
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[#252525] text-white mt-auto border-t border-[#C6A15B]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              {settings?.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={businessName}
                  className="h-9 w-9 object-contain rounded-sm bg-white/10 p-1"
                />
              ) : (
                <BrandMark compact businessName="" />
              )}
              <span className="font-serif text-xl font-semibold tracking-[0.14em] text-[#E5D2A5] uppercase">
                {businessName}
              </span>
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed max-w-xs">
              Curated gold jewellery celebrating timeless Indian artistry, certified purity, and
              personal showroom service.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {settings?.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-full border border-neutral-600 flex items-center justify-center text-neutral-300 hover:border-[#C6A15B] hover:text-[#E5D2A5] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings?.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-10 h-10 rounded-full border border-neutral-600 flex items-center justify-center text-neutral-300 hover:border-[#C6A15B] hover:text-[#E5D2A5] transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {whatsappDigits && (
                <button
                  type="button"
                  onClick={() => openGeneralWhatsApp(settings)}
                  aria-label="WhatsApp"
                  className="w-10 h-10 rounded-full border border-neutral-600 flex items-center justify-center text-neutral-300 hover:border-[#C6A15B] hover:text-[#E5D2A5] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-serif text-lg font-medium text-[#E5D2A5] mb-4 tracking-wide">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <Link to="/" className="hover:text-[#E5D2A5] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#E5D2A5] transition-colors">
                  Collections
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#E5D2A5] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#E5D2A5] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="font-serif text-lg font-medium text-[#E5D2A5] mb-4 tracking-wide">
              Showroom & Contact
            </h4>
            <ul className="space-y-3 text-sm text-neutral-300">
              {settings?.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{settings.address}</span>
                </li>
              )}
              {settings?.contact_number && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C6A15B] shrink-0" />
                  <span>{settings.contact_number}</span>
                </li>
              )}
              {settings?.whatsapp_number && (
                <li className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-[#C6A15B] shrink-0" />
                  <span>WhatsApp: +{whatsappDigits || settings.whatsapp_number}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Hours & Quick Enquiry */}
          <div>
            <h4 className="font-serif text-lg font-medium text-[#E5D2A5] mb-4 tracking-wide">
              Business Hours
            </h4>
            <div className="space-y-4 text-sm text-neutral-300">
              {settings?.business_hours ? (
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{settings.business_hours}</span>
                </div>
              ) : (
                <p className="text-neutral-400">Business hours available upon enquiry.</p>
              )}

              {whatsappDigits && (
                <button
                  type="button"
                  onClick={() => openGeneralWhatsApp(settings)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#C6A15B] text-[#252525] font-medium rounded-lg hover:bg-[#E5D2A5] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enquire on WhatsApp
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
          <p>
            © {currentYear} {businessName}. All rights reserved.
          </p>
          <p>Catalogue & Personal WhatsApp Consultation</p>
        </div>
      </div>
    </footer>
  )
}

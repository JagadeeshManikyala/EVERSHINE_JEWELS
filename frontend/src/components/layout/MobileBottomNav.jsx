import { NavLink, useLocation } from 'react-router-dom'
import { Gem, Home, Info, PhoneCall } from 'lucide-react'

const MOBILE_TABS = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Collections', to: '/collections', icon: Gem },
  { label: 'About', to: '/about', icon: Info },
  { label: 'Contact', to: '/contact', icon: PhoneCall },
]

export default function MobileBottomNav() {
  const { pathname } = useLocation()

  // ProductDetailsPage renders its own sticky WhatsApp enquiry bar at the bottom on mobile.
  if (pathname.startsWith('/products/')) {
    return null
  }

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5D2A5] shadow-[0_-4px_20px_rgba(37,37,37,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors touch-manipulation ${
                  isActive
                    ? 'text-[#9A742E]'
                    : 'text-[#777777] active:text-[#252525]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`px-3 py-1 rounded-full transition-colors ${
                      isActive ? 'bg-[#F8F5EF] border border-[#E5D2A5]' : ''
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={isActive ? 2.1 : 1.7} />
                  </span>
                  <span className="leading-none">{tab.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

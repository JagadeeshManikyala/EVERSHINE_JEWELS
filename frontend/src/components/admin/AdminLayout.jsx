import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import {
  ExternalLink,
  FolderKanban,
  Gem,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import BrandMark from '../common/BrandMark'

const ADMIN_LINKS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Gem },
  { label: 'Categories', to: '/admin/categories', icon: FolderKanban },
  { label: 'Website Settings', to: '/admin/settings', icon: Settings },
]

export function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#C6A15B] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#777777]">Verifying admin session...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }

  return children
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { admin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between bg-[#252525] text-white p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-700">
          <Link to="/admin" onClick={() => setSidebarOpen(false)}>
            <span className="font-serif text-lg font-semibold tracking-[0.14em] text-[#E5D2A5] uppercase">
              EVERSHINE ADMIN
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-neutral-300 hover:text-white cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1.5" aria-label="Admin navigation">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-[#C6A15B] text-[#252525] font-semibold'
                      : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="pt-5 border-t border-neutral-700 space-y-3">
        {admin && (
          <div className="px-2">
            <p className="text-xs font-medium text-white truncate">{admin.name}</p>
            <p className="text-[11px] text-neutral-400 truncate">{admin.email}</p>
          </div>
        )}

        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[40px] flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#E5D2A5] border border-neutral-600 rounded-lg hover:border-[#C6A15B] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Customer Site
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[40px] flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-neutral-200 bg-neutral-800 rounded-lg hover:bg-red-900/60 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#E5D2A5]/70 px-4 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="p-2 -ml-2 text-[#252525] hover:text-[#C6A15B] cursor-pointer"
          aria-label="Open admin menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        <BrandMark compact businessName="EVERSHINE ADMIN" />
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View storefront"
          className="p-2 text-[#777777] hover:text-[#252525]"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>
      </header>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85%] shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { getApiErrorMessage } from '../../services/api'
import BrandMark from '../../components/common/BrandMark'

export default function AdminLoginPage() {
  const { login, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!loading && isAuthenticated) {
    return <Navigate to="/admin" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.')
      return
    }

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to sign in. Check your credentials.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <BrandMark businessName="EVERSHINE JEWELS" />
          <p className="text-xs tracking-[0.22em] uppercase text-[#9A742E]">
            Admin Management Portal
          </p>
        </div>

        <div className="bg-white border border-[#E5D2A5]/70 rounded-2xl p-6 sm:p-8 shadow-xs">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#252525] mb-1.5">
            Sign In
          </h1>
          <p className="text-sm text-[#777777] mb-6">
            Access your catalogue, categories, imagery, and showroom settings.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm text-[#252525] focus:outline-none focus:border-[#C6A15B]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full min-h-[46px] pl-10 pr-11 py-2.5 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm text-[#252525] focus:outline-none focus:border-[#C6A15B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#777777] hover:text-[#252525] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] bg-[#252525] text-white text-sm font-medium rounded-lg hover:bg-[#3a3a3a] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link to="/" className="text-xs sm:text-sm text-[#777777] hover:text-[#252525]">
            ← Return to EVERSHINE JEWELS Storefront
          </Link>
        </div>
      </div>
    </div>
  )
}

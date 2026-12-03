import { useEffect, useState } from 'react'
import { CheckCircle2, Upload } from 'lucide-react'
import { useSettings } from '../../contexts/SettingsContext'
import { adminApi, storefrontApi } from '../../services/jewelleryService'
import { getApiErrorMessage } from '../../services/api'
import { optimizeImageUrl } from '../../utils/formatters'
import { sanitizeWhatsAppNumber } from '../../services/whatsappService'

export default function AdminSettingsPage() {
  const { refreshSettings } = useSettings()
  const [form, setForm] = useState({
    business_name: '',
    logo_url: '',
    logo_public_id: '',
    whatsapp_number: '',
    contact_number: '',
    address: '',
    business_hours: '',
    instagram_url: '',
    facebook_url: '',
    google_maps_url: '',
    homepage_banner_title: '',
    homepage_banner_description: '',
    homepage_banner_image_url: '',
    homepage_banner_public_id: '',
    about_title: '',
    about_story: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingKey, setUploadingKey] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    storefrontApi
      .getSettings()
      .then((data) => {
        setForm({
          business_name: data.business_name || '',
          logo_url: data.logo_url || '',
          logo_public_id: data.logo_public_id || '',
          whatsapp_number: data.whatsapp_number || '',
          contact_number: data.contact_number || '',
          address: data.address || '',
          business_hours: data.business_hours || '',
          instagram_url: data.instagram_url || '',
          facebook_url: data.facebook_url || '',
          google_maps_url: data.google_maps_url || '',
          homepage_banner_title: data.homepage_banner_title || '',
          homepage_banner_description: data.homepage_banner_description || '',
          homepage_banner_image_url: data.homepage_banner_image_url || '',
          homepage_banner_public_id: data.homepage_banner_public_id || '',
          about_title: data.about_title || '',
          about_story: data.about_story || '',
        })
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Unable to load settings.')))
      .finally(() => setLoading(false))
  }, [])

  const handleUpload = async (fieldPrefix, file) => {
    if (!file) return
    setError('')
    setUploadingKey(fieldPrefix)
    try {
      const uploaded = await adminApi.uploadImage(file, { folder: 'branding' })
      setForm((prev) => ({
        ...prev,
        [`${fieldPrefix}_url`]: uploaded.image_url,
        [`${fieldPrefix}_public_id`]: uploaded.public_id,
      }))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to upload image.'))
    } finally {
      setUploadingKey('')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.business_name.trim()) {
      setError('Business name is required.')
      return
    }
    setSaving(true)
    try {
      await adminApi.updateSettings(form)
      await refreshSettings()
      setSuccess('Website settings updated and published to storefront.')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save website settings.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white border border-[#E5D2A5]/60 rounded-xl p-8 text-center text-sm text-[#777777]">
        Loading website settings...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs tracking-[0.2em] uppercase text-[#9A742E] mb-1">
          Configuration
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#252525]">
          Website & Showroom Settings
        </h1>
        <p className="text-sm text-[#777777] mt-1">
          Changes saved here immediately update your customer website, footer, contact page,
          and WhatsApp enquiry destination.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Branding & Contact */}
        <div className="bg-white border border-[#E5D2A5]/60 rounded-xl p-5 sm:p-6 space-y-5">
          <h2 className="font-serif text-xl font-semibold text-[#252525] border-b border-[#E5D2A5]/40 pb-3">
            Business Identity & Contact
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Business Name *
              </label>
              <input
                type="text"
                required
                value={form.business_name}
                onChange={(e) => setForm((p) => ({ ...p, business_name: e.target.value }))}
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                WhatsApp Number (with country code)
              </label>
              <input
                type="text"
                value={form.whatsapp_number}
                onChange={(e) => setForm((p) => ({ ...p, whatsapp_number: e.target.value }))}
                placeholder="e.g. 919876543210"
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
              <p className="text-[11px] text-[#777777] mt-1">
                Used for wa.me links:{' '}
                <span className="font-mono">
                  wa.me/{sanitizeWhatsAppNumber(form.whatsapp_number) || '...'}
                </span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Contact Phone Number
              </label>
              <input
                type="text"
                value={form.contact_number}
                onChange={(e) => setForm((p) => ({ ...p, contact_number: e.target.value }))}
                placeholder="e.g. +91 98765 43210"
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Business Timings
              </label>
              <input
                type="text"
                value={form.business_hours}
                onChange={(e) => setForm((p) => ({ ...p, business_hours: e.target.value }))}
                placeholder="e.g. Mon – Sat: 10:30 AM – 8:00 PM"
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
              Shop Address
            </label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
              Brand Logo (Optional)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={form.logo_url}
                onChange={(e) =>
                  setForm((p) => ({ ...p, logo_url: e.target.value, logo_public_id: '' }))
                }
                placeholder="Logo image URL or upload"
                className="flex-1 min-h-[42px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
              <label className="min-h-[42px] px-4 py-2 inline-flex items-center justify-center gap-1.5 bg-[#F8F5EF] border border-[#C6A15B] text-xs font-medium rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingKey === 'logo' ? 'Uploading...' : 'Upload Logo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    e.target.value = ''
                    handleUpload('logo', file)
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Social & Maps */}
        <div className="bg-white border border-[#E5D2A5]/60 rounded-xl p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#252525] border-b border-[#E5D2A5]/40 pb-3">
            Social Media & Location Links
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Instagram URL
              </label>
              <input
                type="url"
                value={form.instagram_url}
                onChange={(e) => setForm((p) => ({ ...p, instagram_url: e.target.value }))}
                placeholder="https://instagram.com/..."
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Facebook URL
              </label>
              <input
                type="url"
                value={form.facebook_url}
                onChange={(e) => setForm((p) => ({ ...p, facebook_url: e.target.value }))}
                placeholder="https://facebook.com/..."
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Google Maps URL
              </label>
              <input
                type="url"
                value={form.google_maps_url}
                onChange={(e) => setForm((p) => ({ ...p, google_maps_url: e.target.value }))}
                placeholder="https://maps.google.com/..."
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>
          </div>
        </div>

        {/* Homepage Banner & About Story */}
        <div className="bg-white border border-[#E5D2A5]/60 rounded-xl p-5 sm:p-6 space-y-5">
          <h2 className="font-serif text-xl font-semibold text-[#252525] border-b border-[#E5D2A5]/40 pb-3">
            Homepage Banner & Brand Story
          </h2>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Homepage Banner Title
              </label>
              <input
                type="text"
                value={form.homepage_banner_title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, homepage_banner_title: e.target.value }))
                }
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Homepage Banner Description
              </label>
              <textarea
                rows={2}
                value={form.homepage_banner_description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, homepage_banner_description: e.target.value }))
                }
                className="w-full px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                Homepage Banner Image
              </label>
              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <input
                  type="text"
                  value={form.homepage_banner_image_url}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      homepage_banner_image_url: e.target.value,
                      homepage_banner_public_id: '',
                    }))
                  }
                  className="flex-1 min-h-[42px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
                />
                <label className="min-h-[42px] px-4 py-2 inline-flex items-center justify-center gap-1.5 bg-[#F8F5EF] border border-[#C6A15B] text-xs font-medium rounded-lg cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingKey === 'homepage_banner' ? 'Uploading...' : 'Upload Banner'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ''
                      handleUpload('homepage_banner', file)
                    }}
                    className="hidden"
                  />
                </label>
              </div>
              {form.homepage_banner_image_url && (
                <img
                  src={optimizeImageUrl(form.homepage_banner_image_url, 800)}
                  alt="Homepage banner preview"
                  className="w-full max-w-md aspect-[16/9] object-cover rounded-lg border border-[#E5D2A5]"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                About Section Heading
              </label>
              <input
                type="text"
                value={form.about_title}
                onChange={(e) => setForm((p) => ({ ...p, about_title: e.target.value }))}
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#555555] mb-1.5">
                About Brand Story
              </label>
              <textarea
                rows={4}
                value={form.about_story}
                onChange={(e) => setForm((p) => ({ ...p, about_story: e.target.value }))}
                className="w-full px-3.5 py-2 bg-[#F8F5EF]/50 border border-[#E5D2A5] rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || Boolean(uploadingKey)}
            className="min-h-[48px] px-8 py-3 bg-[#252525] text-white text-sm font-medium rounded-lg hover:bg-[#3a3a3a] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving ? 'Saving Settings...' : 'Save Website Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}

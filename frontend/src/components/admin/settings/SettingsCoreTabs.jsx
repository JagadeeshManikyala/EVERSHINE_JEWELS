import { useRef } from 'react'
import {
  Bold,
  Building2,
  Calendar,
  Clock,
  Globe,
  Italic,
  List,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  PhoneCall,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react'
import { sanitizeWhatsAppNumber } from '../../../services/whatsappService'
import {
  ColorPickerField,
  FieldInput,
  FieldLabel,
  ImageUploadCard,
} from './SettingsFieldPrimitives'
import {
  composeBusinessHoursString,
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
} from './settingsConfig'

function TabSectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-3 pb-4 mb-5 border-b border-[#E8DDC8]/80">
      <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#E8DDC8] flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-[#B78B36]" strokeWidth={1.75} />
      </div>
      <div className="min-w-0">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#252525] leading-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-[#77716A] mt-0.5">{subtitle}</p>
      </div>
    </div>
  )
}

export function GeneralTab({
  form,
  onChange,
  uploadingKey,
  onUpload,
  onError,
}) {
  const storyRef = useRef(null)

  const applyStoryFormatting = (mode) => {
    const textarea = storyRef.current
    const current = form.about_story || ''
    if (!textarea) return

    const start = textarea.selectionStart ?? current.length
    const end = textarea.selectionEnd ?? current.length
    const selected = current.slice(start, end)

    let insertion = ''
    if (mode === 'bold') {
      insertion = selected ? `**${selected}**` : '**bold text**'
    } else if (mode === 'italic') {
      insertion = selected ? `*${selected}*` : '*italic text*'
    } else if (mode === 'bullet') {
      const target = selected || 'Craftsmanship highlight'
      insertion = target
        .split('\n')
        .map((line) => (line.startsWith('• ') ? line : `• ${line}`))
        .join('\n')
    } else if (mode === 'divider') {
      insertion = `${selected}\n\n`
    }

    const updated = current.slice(0, start) + insertion + current.slice(end)
    onChange('about_story', updated)

    requestAnimationFrame(() => {
      textarea.focus()
      const caret = start + insertion.length
      textarea.setSelectionRange(caret, caret)
    })
  }

  return (
    <div>
      <TabSectionHeader
        icon={Store}
        title="Business Information"
        subtitle="Update your business details and brand information"
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-7">
        {/* Left Section - Business Info */}
        <div className="md:col-span-7 space-y-4">
          <FieldInput
            icon={Store}
            label="Business Name"
            required
            value={form.business_name}
            onChange={(e) => onChange('business_name', e.target.value)}
            placeholder="EVERSHINE JEWELS"
          />

          <FieldInput
            icon={Tag}
            label="Tagline"
            value={form.tagline}
            onChange={(e) => onChange('tagline', e.target.value)}
            placeholder="Fine Gold Jewellery"
          />

          <div>
            <FieldLabel
              label="About Business"
              hint="Supports bold, italic, and bullet highlights"
            />
            <div className="border border-[#E8DDC8] rounded-xl overflow-hidden bg-[#FCF9F3] focus-within:border-[#C49A4A] focus-within:bg-white transition-colors">
              <div className="flex items-center gap-1 px-2.5 py-1.5 bg-[#FAF5EB] border-b border-[#E8DDC8]">
                <button
                  type="button"
                  onClick={() => applyStoryFormatting('bold')}
                  title="Bold (**text**)"
                  className="p-1.5 rounded-lg text-[#4A433B] hover:bg-white hover:text-[#252525] cursor-pointer"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => applyStoryFormatting('italic')}
                  title="Italic (*text*)"
                  className="p-1.5 rounded-lg text-[#4A433B] hover:bg-white hover:text-[#252525] cursor-pointer"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => applyStoryFormatting('bullet')}
                  title="Add bullet item"
                  className="p-1.5 rounded-lg text-[#4A433B] hover:bg-white hover:text-[#252525] cursor-pointer"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <span className="ml-auto text-[11px] text-[#8A8075]">
                  {(form.about_story || '').length} chars
                </span>
              </div>
              <textarea
                ref={storyRef}
                rows={4}
                value={form.about_story}
                onChange={(e) => onChange('about_story', e.target.value)}
                placeholder="Discover timeless gold jewellery crafted to make every moment special."
                className="w-full px-3.5 py-2.5 bg-transparent text-base sm:text-sm text-[#252525] placeholder:text-[#9D9386] focus:outline-none resize-y"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput
              icon={Sparkles}
              label="About Section Heading"
              value={form.about_title}
              onChange={(e) => onChange('about_title', e.target.value)}
              placeholder="Crafted in Pure Gold..."
            />
            <FieldInput
              icon={Calendar}
              label="Established Year"
              value={form.established_year}
              onChange={(e) => onChange('established_year', e.target.value)}
              placeholder="2020"
              maxLength={4}
              inputMode="numeric"
            />
          </div>
        </div>

        {/* Right Section - Branding Previews */}
        <div className="md:col-span-5 space-y-5 md:border-l md:border-[#E8DDC8]/70 md:pl-6">
          <ImageUploadCard
            label="Business Logo"
            buttonLabel="Change Logo"
            recommendedText="Recommended size: 200×80px or square PNG"
            imageUrl={form.logo_url}
            fallbackUrl="/images/evershine-logo.png"
            uploading={uploadingKey === 'logo'}
            onUploadFile={(file) => onUpload('logo', file)}
            onUrlChange={(url, pid) => {
              onChange('logo_url', url)
              onChange('logo_public_id', pid)
            }}
            onValidationError={onError}
          />

          <div className="pt-4 border-t border-[#E8DDC8]/70">
            <ImageUploadCard
              label="Favicon"
              buttonLabel="Change Favicon"
              recommendedText="Recommended size: 32×32px (PNG or ICO)"
              imageUrl={form.favicon_url}
              fallbackUrl="/images/evershine-logo.png"
              uploading={uploadingKey === 'favicon'}
              compactSquare
              allowIco
              onUploadFile={(file) => onUpload('favicon', file)}
              onUrlChange={(url, pid) => {
                onChange('favicon_url', url)
                onChange('favicon_public_id', pid)
              }}
              onValidationError={onError}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

const WA_TEMPLATE_VARS = [
  '{business_name}',
  '{product_name}',
  '{product_code}',
  '{gold_purity}',
  '{weight}',
  '{price}',
]

export function ContactTab({ form, onChange }) {
  const waDigits = sanitizeWhatsAppNumber(form.whatsapp_number)
  const tplRef = useRef(null)

  const insertPlaceholder = (token) => {
    const el = tplRef.current
    const current = form.whatsapp_message_template || ''
    if (!el) {
      onChange('whatsapp_message_template', `${current} ${token}`.trim())
      return
    }
    const start = el.selectionStart ?? current.length
    const end = el.selectionEnd ?? current.length
    const next = current.slice(0, start) + token + current.slice(end)
    onChange('whatsapp_message_template', next)
    requestAnimationFrame(() => {
      el.focus()
      const pos = start + token.length
      el.setSelectionRange(pos, pos)
    })
  }

  return (
    <div>
      <TabSectionHeader
        icon={PhoneCall}
        title="Contact & WhatsApp"
        subtitle="Configure showroom numbers, email, and dynamic product enquiry messages"
      />

      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldInput
              icon={MessageCircle}
              label="WhatsApp Number (with country code)"
              value={form.whatsapp_number}
              onChange={(e) => onChange('whatsapp_number', e.target.value)}
              placeholder="e.g. 919876543210"
            />
            <p className="text-[11px] text-[#77716A] mt-1.5">
              Used dynamically across all product & showroom WhatsApp links:{' '}
              <span className="font-mono text-[#9A742E]">
                {waDigits ? `https://wa.me/${waDigits}` : 'Not configured'}
              </span>
            </p>
          </div>

          <FieldInput
            icon={Mail}
            type="email"
            label="Business Email"
            value={form.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="care@evershinejewels.com"
          />

          <FieldInput
            icon={Phone}
            label="Primary Contact Number"
            value={form.contact_number}
            onChange={(e) => onChange('contact_number', e.target.value)}
            placeholder="+91 98765 43210"
          />

          <FieldInput
            icon={Phone}
            label="Alternate Contact Number"
            value={form.alternate_contact_number}
            onChange={(e) => onChange('alternate_contact_number', e.target.value)}
            placeholder="+91 98765 00000 (Optional)"
          />
        </div>

        <div>
          <FieldLabel
            label="WhatsApp Enquiry Message Template (Optional)"
            hint="Leave blank to use default luxury template"
          />
          <textarea
            ref={tplRef}
            rows={5}
            value={form.whatsapp_message_template}
            onChange={(e) => onChange('whatsapp_message_template', e.target.value)}
            placeholder={`Hello {business_name},\n\nI am interested in {product_name} ({product_code}).\nPurity: {gold_purity} | Weight: {weight}\n{price}\n\nPlease share more details.`}
            className="w-full px-3.5 py-2.5 bg-[#FCF9F3] border border-[#E8DDC8] rounded-xl text-base sm:text-sm text-[#252525] placeholder:text-[#9D9386] focus:outline-none focus:border-[#C49A4A] focus:bg-white"
          />
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="text-[11px] text-[#77716A] mr-1">Insert tag:</span>
            {WA_TEMPLATE_VARS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => insertPlaceholder(tag)}
                className="px-2 py-1 text-[11px] font-mono bg-[#FAF5EB] border border-[#E8DDC8] text-[#6B5120] rounded-lg hover:border-[#C49A4A] cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#77716A] mt-1.5">
            Note: `{`{price}`}` is automatically omitted whenever a product&apos;s price is
            hidden.
          </p>
        </div>
      </div>
    </div>
  )
}

const WEEKLY_HOLIDAY_OPTIONS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'None',
]

export function LocationHoursTab({ form, onChange }) {
  const computedSummary = composeBusinessHoursString({
    working_days: form.working_days,
    opening_time: form.opening_time,
    closing_time: form.closing_time,
    weekly_holiday: form.weekly_holiday,
  })

  return (
    <div>
      <TabSectionHeader
        icon={MapPin}
        title="Business Location & Hours"
        subtitle="Manage your showroom address, map directions, and operating schedule"
      />

      <div className="space-y-5">
        <div>
          <FieldLabel label="Shop Address" />
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => onChange('address', e.target.value)}
            placeholder="Showroom street address, landmark..."
            className="w-full px-3.5 py-2.5 bg-[#FCF9F3] border border-[#E8DDC8] rounded-xl text-base sm:text-sm text-[#252525] placeholder:text-[#9D9386] focus:outline-none focus:border-[#C49A4A] focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FieldInput
            icon={Building2}
            label="City"
            value={form.city}
            onChange={(e) => onChange('city', e.target.value)}
            placeholder="e.g. Jaipur"
          />
          <FieldInput
            icon={MapPin}
            label="State"
            value={form.state}
            onChange={(e) => onChange('state', e.target.value)}
            placeholder="e.g. Rajasthan"
          />
          <FieldInput
            icon={MapPin}
            label="PIN Code"
            value={form.pin_code}
            onChange={(e) => onChange('pin_code', e.target.value)}
            placeholder="e.g. 302001"
            maxLength={12}
          />
        </div>

        <FieldInput
          icon={Globe}
          type="url"
          label="Google Maps URL"
          value={form.google_maps_url}
          onChange={(e) => onChange('google_maps_url', e.target.value)}
          placeholder="https://maps.google.com/..."
        />

        <div className="pt-4 border-t border-[#E8DDC8]/70 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A742E]">
            Showroom Operating Hours
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FieldInput
              icon={Clock}
              type="time"
              label="Opening Time"
              value={form.opening_time}
              onChange={(e) => onChange('opening_time', e.target.value)}
            />
            <FieldInput
              icon={Clock}
              type="time"
              label="Closing Time"
              value={form.closing_time}
              onChange={(e) => onChange('closing_time', e.target.value)}
            />
            <FieldInput
              icon={Calendar}
              label="Working Days"
              value={form.working_days}
              onChange={(e) => onChange('working_days', e.target.value)}
              placeholder="Mon – Sat"
            />
            <div>
              <FieldLabel label="Weekly Holiday" />
              <select
                value={form.weekly_holiday}
                onChange={(e) => onChange('weekly_holiday', e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#FCF9F3] border border-[#E8DDC8] rounded-xl text-base sm:text-sm text-[#252525] focus:outline-none focus:border-[#C49A4A] focus:bg-white"
              >
                <option value="">Select day</option>
                {WEEKLY_HOLIDAY_OPTIONS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF5EB] border border-[#E8DDC8] px-4 py-3 text-xs text-[#554B3E] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Storefront Hours Preview:</strong>{' '}
              {computedSummary || form.business_hours || 'Configure working days & times above'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AppearanceTab({ form, onChange, uploadingKey, onUpload, onError }) {
  return (
    <div>
      <TabSectionHeader
        icon={Palette}
        title="Appearance & Branding"
        subtitle="Customize ivory & gold accents, website logos, and browser icon"
      />

      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ColorPickerField
            label="Primary Theme Color"
            value={form.primary_color}
            defaultHex={DEFAULT_PRIMARY_COLOR}
            onChange={(val) => onChange('primary_color', val)}
          />
          <ColorPickerField
            label="Secondary Theme Color"
            value={form.secondary_color}
            defaultHex={DEFAULT_SECONDARY_COLOR}
            onChange={(val) => onChange('secondary_color', val)}
          />
        </div>

        <div className="rounded-xl border border-[#E8DDC8] bg-[#FCF9F3] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="w-8 h-8 rounded-lg border border-black/10 shrink-0"
              style={{ backgroundColor: form.primary_color || DEFAULT_PRIMARY_COLOR }}
            />
            <span
              className="w-8 h-8 rounded-lg border border-black/10 shrink-0"
              style={{ backgroundColor: form.secondary_color || DEFAULT_SECONDARY_COLOR }}
            />
            <div className="text-xs text-[#4A433B]">
              <p className="font-semibold">Live Ivory &amp; Gold Palette</p>
              <p className="text-[#77716A]">
                Default palette uses Primary Gold ({DEFAULT_PRIMARY_COLOR}) and Light Gold (
                {DEFAULT_SECONDARY_COLOR}).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange('primary_color', DEFAULT_PRIMARY_COLOR)
              onChange('secondary_color', DEFAULT_SECONDARY_COLOR)
            }}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-[#E8DDC8] rounded-lg hover:border-[#C49A4A] cursor-pointer"
          >
            Restore Luxury Default
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 border-t border-[#E8DDC8]/70">
          <ImageUploadCard
            label="Website Logo"
            buttonLabel="Upload Website Logo"
            recommendedText="Header & mobile drawer"
            imageUrl={form.logo_url}
            fallbackUrl="/images/evershine-logo.png"
            uploading={uploadingKey === 'logo'}
            onUploadFile={(file) => onUpload('logo', file)}
            onUrlChange={(url, pid) => {
              onChange('logo_url', url)
              onChange('logo_public_id', pid)
            }}
            onValidationError={onError}
          />

          <ImageUploadCard
            label="Footer Logo"
            buttonLabel="Upload Footer Logo"
            recommendedText="Defaults to Website Logo if empty"
            imageUrl={form.footer_logo_url}
            fallbackUrl={form.logo_url || '/images/evershine-logo.png'}
            uploading={uploadingKey === 'footer_logo'}
            onUploadFile={(file) => onUpload('footer_logo', file)}
            onUrlChange={(url, pid) => {
              onChange('footer_logo_url', url)
              onChange('footer_logo_public_id', pid)
            }}
            onValidationError={onError}
          />

          <ImageUploadCard
            label="Favicon"
            buttonLabel="Upload Favicon"
            recommendedText="32×32px PNG or ICO"
            imageUrl={form.favicon_url}
            fallbackUrl="/images/evershine-logo.png"
            uploading={uploadingKey === 'favicon'}
            allowIco
            onUploadFile={(file) => onUpload('favicon', file)}
            onUrlChange={(url, pid) => {
              onChange('favicon_url', url)
              onChange('favicon_public_id', pid)
            }}
            onValidationError={onError}
          />
        </div>
      </div>
    </div>
  )
}

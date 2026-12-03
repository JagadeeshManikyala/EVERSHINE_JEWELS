import { formatINR, formatWeightNumber } from '../utils/formatters.js'

/**
 * Clean a phone number into digits-only international format for wa.me links.
 */
export function sanitizeWhatsAppNumber(phoneNumber) {
  if (!phoneNumber) return ''
  return String(phoneNumber).replace(/\D/g, '')
}

/**
 * Generate the formatted WhatsApp enquiry message for a gold jewellery product.
 * Omits price completely when product.show_price is false or price is null.
 */
export function generateProductEnquiryMessage(product, businessName = 'EVERSHINE JEWELS') {
  if (!product) {
    return `Hello ${businessName},\n\nI would like to enquire about your gold jewellery collection.`
  }

  const lines = [
    `Hello ${businessName || 'EVERSHINE JEWELS'},`,
    '',
    'I am interested in the following jewellery product.',
    '',
    `Product Name: ${product.name}`,
    '',
    `Product Code: ${product.product_code}`,
  ]

  if (product.gold_purity) {
    lines.push('', `Gold Purity: ${product.gold_purity}`)
  }

  const weightFormatted = formatWeightNumber(product.weight)
  if (weightFormatted) {
    lines.push('', `Weight: ${weightFormatted} grams`)
  }

  if (product.show_price && product.price !== null && product.price !== undefined) {
    lines.push('', `Price: ${formatINR(product.price)}`)
  }

  lines.push('', 'Please share more details about this product.')

  return lines.join('\n')
}

/**
 * Generate a WhatsApp Click-to-Chat URL using encodeURIComponent().
 */
export function generateWhatsAppUrl(phoneNumber, message = '') {
  const digits = sanitizeWhatsAppNumber(phoneNumber)
  if (!digits) return ''
  const base = `https://wa.me/${digits}`
  if (!message) return base
  return `${base}?text=${encodeURIComponent(message)}`
}

/**
 * Open WhatsApp enquiry in a new browser tab/window using dynamic business settings.
 * Prevents enquiry submission if product is unavailable or WhatsApp number is missing.
 */
export function openWhatsAppEnquiry(product, settings) {
  if (product && product.availability !== 'available') {
    return { ok: false, reason: 'unavailable' }
  }
  const phone = settings?.whatsapp_number
  const digits = sanitizeWhatsAppNumber(phone)
  if (!digits) {
    return { ok: false, reason: 'missing_number' }
  }

  const businessName = settings?.business_name || 'EVERSHINE JEWELS'
  const message = generateProductEnquiryMessage(product, businessName)
  const url = generateWhatsAppUrl(digits, message)

  if (!url) {
    return { ok: false, reason: 'invalid_url' }
  }

  window.open(url, '_blank', 'noopener,noreferrer')
  return { ok: true, url }
}

/**
 * Open a general WhatsApp conversation (for header, footer, or contact page).
 */
export function openGeneralWhatsApp(settings, customMessage) {
  const digits = sanitizeWhatsAppNumber(settings?.whatsapp_number)
  if (!digits) return false
  const businessName = settings?.business_name || 'EVERSHINE JEWELS'
  const message =
    customMessage ||
    `Hello ${businessName},\n\nI would like to enquire about your gold jewellery collections.`
  const url = generateWhatsAppUrl(digits, message)
  if (!url) return false
  window.open(url, '_blank', 'noopener,noreferrer')
  return true
}

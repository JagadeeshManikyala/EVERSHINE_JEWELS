/**
 * Format numeric weight cleanly (e.g. 15.000 -> "15", 11.400 -> "11.4").
 */
export function formatWeightNumber(weight) {
  if (weight === null || weight === undefined || Number.isNaN(Number(weight))) {
    return ''
  }
  return String(Number(Number(weight).toFixed(3)))
}

/**
 * Format Indian Rupee price (e.g. 125000 -> "₹1,25,000").
 */
export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return ''
  }
  const num = Number(amount)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num)
}

/**
 * Optimize Cloudinary URLs for crisp mobile & desktop delivery.
 * Local static assets and non-Cloudinary URLs are returned unchanged.
 */
export function optimizeImageUrl(url, width = 800) {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url
  }
  if (url.includes('/image/upload/f_auto') || url.includes('/image/upload/q_auto')) {
    return url
  }
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width},c_limit/`)
}

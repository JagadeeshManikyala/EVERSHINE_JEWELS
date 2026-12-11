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
 * Normalize stored image URLs (Neon S3, /api/media/* proxy, or sample assets).
 */
export function optimizeImageUrl(url) {
  return url || ''
}

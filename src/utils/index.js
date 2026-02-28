export function formatCurrency(amount) {
  if (amount == null || amount === '') return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatTime(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':')
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const display = hour % 12 || 12
  return `${display}:${m} ${ampm}`
}

export function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export function daysFromNow(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

export function daysAgo(n) {
  return daysFromNow(-n)
}

export function isOverdue(dateStr) {
  if (!dateStr) return false
  return dateStr < todayStr()
}

export function isDueToday(dateStr) {
  if (!dateStr) return false
  return dateStr === todayStr()
}

export function isDueWithin(dateStr, days) {
  if (!dateStr) return false
  const today = todayStr()
  const limit = daysFromNow(days)
  return dateStr >= today && dateStr <= limit
}

export function generateId(prefix = 'ID') {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

export function relativeDate(dateStr) {
  if (!dateStr) return '—'
  const today = new Date(todayStr())
  const d = new Date(dateStr + 'T00:00:00')
  const diff = Math.round((d - today) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff > 1 && diff <= 7) return `In ${diff} days`
  if (diff < -1 && diff >= -7) return `${Math.abs(diff)} days ago`
  return formatDateShort(dateStr)
}

export function starRating(rating) {
  const full = Math.round(rating || 0)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}

export function truncate(str, n = 80) {
  if (!str) return ''
  return str.length > n ? str.slice(0, n) + '…' : str
}

export function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const k = item[key]
    if (!acc[k]) acc[k] = []
    acc[k].push(item)
    return acc
  }, {})
}

export function sortBy(arr, key, dir = 'desc') {
  return [...arr].sort((a, b) => {
    const av = a[key] || ''
    const bv = b[key] || ''
    if (dir === 'asc') return av < bv ? -1 : av > bv ? 1 : 0
    return av > bv ? -1 : av < bv ? 1 : 0
  })
}

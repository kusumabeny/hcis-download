const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

// "2026-09-21", "14:05" → "21 Sep 2026, 14:05". A 00:00 time means no time was recorded.
export function formatReleaseDate(date, time) {
  if (!date) return '-'
  const [y, m, d] = date.split('-').map(Number)
  if (!y || !m || !d) return date
  const label = `${d} ${MONTHS[m - 1]} ${y}`
  return time && time !== '00:00' ? `${label}, ${time}` : label
}

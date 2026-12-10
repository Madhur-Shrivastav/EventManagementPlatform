export const getEventId = event => event.id || event.event_id

export const getPublicSlug = event => event.slug || event.public_slug || event.event_slug

export const getPublicPath = event => `/events/${encodeURIComponent(getPublicSlug(event))}`

export const getLocation = event => event.venue || event.address || 'Venue not set'

export const withoutDeleted = events => (events || []).filter(event => !event.deleted_at)

export function formatDate(value) {
  const date = new Date(value)
  if (!value || Number.isNaN(date.getTime())) return 'Date not set'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

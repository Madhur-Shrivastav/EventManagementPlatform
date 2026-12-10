import { useState } from 'react'
import { Plus, Search, Trash2, RefreshCw, Copy, Check, ExternalLink } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import { Button, ButtonLink, PageHeader, Spinner, Alert, EmptyState } from '../components/UI'
import EventRow from '../components/EventRow'
import { useEvents } from '../utils/useEvents'
import { getEventId, getPublicSlug, getPublicPath } from '../utils/events'

const matches = (event, query) =>
  [event.name, event.category, event.venue, event.address, event.status]
    .some(value => String(value || '').toLowerCase().includes(query))

export default function Events() {
  const { events, setEvents, loading, error, setError, reload } = useEvents()
  const [success, setSuccess] = useState('')
  const [query, setQuery] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [copiedId, setCopiedId] = useState(null)

  const search = query.trim().toLowerCase()
  const visibleEvents = events.filter(event => matches(event, search))

  const copyLink = async event => {
    const url = window.location.origin + getPublicPath(event)
    setError('')
    setSuccess('')
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(getEventId(event))
      setSuccess('Public event link copied.')
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      setError(`Unable to copy the link. Please copy it manually: ${url}`)
    }
  }

  const deleteEvent = async event => {
    const id = getEventId(event)
    if (!id) return setError('Event ID is missing.')
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) return

    setDeletingId(id)
    setError('')
    setSuccess('')
    try {
      await api.delete(`/events/${encodeURIComponent(id)}`)
      setEvents(current => current.filter(item => getEventId(item) !== id))
      setSuccess(`"${event.name}" was deleted.`)
    } catch (err) {
      setError(err.response?.status === 404
        ? 'Delete route not found. Check that DELETE /events/{event_id} is connected in API Gateway and handled by the events Lambda.'
        : getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const createButton = <ButtonLink to="/app/events/new"><Plus size={17} />Create event</ButtonLink>

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        description="Manage, edit and organize your events."
        actions={<>
          <Button variant="secondary" onClick={reload} loading={loading}>
            {!loading && <RefreshCw size={16} />}Refresh
          </Button>
          {createButton}
        </>}
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <label className="relative block sm:max-w-xs">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" aria-label="Search events" placeholder="Search events" value={query} onChange={e => setQuery(e.target.value)} />
      </label>

      {loading ? <Spinner text="Loading events..." /> : !events.length ? (
        <EmptyState title="Your first event starts here" description="Create an event and customize its registration experience." action={createButton} />
      ) : !visibleEvents.length ? (
        <EmptyState title="No matching events" description="Try a different name, venue or status." />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {visibleEvents.map(event => {
            const id = getEventId(event)
            const isShareable = event.status === 'published' && getPublicSlug(event)

            return (
              <EventRow key={id} event={event}>
                {isShareable && (
                  <>
                    <Button variant="secondary" onClick={() => copyLink(event)}>
                      {copiedId === id ? <Check size={15} /> : <Copy size={15} />}
                      {copiedId === id ? 'Copied' : 'Share link'}
                    </Button>
                    <a href={getPublicPath(event)} target="_blank" rel="noopener noreferrer" aria-label={`Open public page for ${event.name}`} className="rounded-xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-50">
                      <ExternalLink size={16} />
                    </a>
                  </>
                )}
                <ButtonLink to={`/app/events/${id}/studio`} variant="secondary">Manage</ButtonLink>
                <Button variant="danger" onClick={() => deleteEvent(event)} loading={deletingId === id} aria-label={`Delete ${event.name}`}>
                  {deletingId !== id && <Trash2 size={16} />}
                </Button>
              </EventRow>
            )
          })}
        </ul>
      )}
    </div>
  )
}
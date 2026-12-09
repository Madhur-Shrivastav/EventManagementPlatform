
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Plus,
  Search,
  Trash2,
  ArrowUpRight,
  MapPin,
  RefreshCw,
} from 'lucide-react'

import api, { getErrorMessage } from '../api/client'
import { Button, Spinner, Alert, EmptyState } from '../components/UI'

export default function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [query, setQuery] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/events')
      setEvents(response.data.events || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  const filteredEvents = useMemo(() => {
    const search = query.trim().toLowerCase()

    if (!search) return events

    return events.filter(event =>
      [
        event.name,
        event.category,
        event.venue,
        event.address,
        event.status,
      ]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(search))
    )
  }, [events, query])

  const handleDelete = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"?\n\nThis action cannot be undone.`
    )

    if (!confirmed) return

    setDeletingId(event.id)
    setError('')
    setSuccess('')

    try {
      await api.delete(`/events/${event.id}`)

      setEvents(current =>
        current.filter(item => item.id !== event.id)
      )

      setSuccess(`"${event.name}" was deleted successfully.`)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date not set'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date not set'
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-brand-600">WORKSPACE</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Events
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage, edit and organize your events.
          </p>
        </div>

        <div className="flex gap-2">
          <Button onClick={fetchEvents}>
            <RefreshCw size={16} />
            Refresh
          </Button>

          <Link to="/app/events/new">
            <Button>
              <Plus size={17} />
              Create event
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-6">
          <Alert>{error}</Alert>
        </div>
      )}

      {success && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              All events
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {events.length} event{events.length !== 1 ? 's' : ''} in your workspace
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 sm:w-72">
            <Search size={16} className="text-slate-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search events..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-10">
            <Spinner text="Loading events..." />
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {filteredEvents.map(event => (
              <div
                key={event.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <CalendarDays size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {event.name}
                    </h3>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        event.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {event.status || 'Unknown'}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={13} />
                      {formatDate(event.start_time)}
                    </span>

                    <span className="flex items-center gap-1">
                      <MapPin size={13} />
                      {event.venue || event.address || 'Venue not set'}
                    </span>

                    {event.category && (
                      <span>{event.category}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/app/events/${event.id}/studio`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Manage
                    <ArrowUpRight size={15} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(event)}
                    disabled={deletingId === event.id}
                    title="Delete event"
                    className="inline-flex items-center justify-center rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === event.id ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8">
            {query ? (
              <p className="text-center text-sm text-slate-500">
                No events match your search.
              </p>
            ) : (
              <EmptyState
                title="Your first event starts here"
                description="Create an event and customize its registration experience."
                action={
                  <Link to="/app/events/new">
                    <Button>
                      <Plus size={16} />
                      Create your first event
                    </Button>
                  </Link>
                }
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

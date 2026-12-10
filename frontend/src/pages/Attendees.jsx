
import { useEffect, useState } from 'react'
import { Download, Search } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import {
  Button,
  SelectField,
  Spinner,
  Alert,
  EmptyState
} from '../components/UI'

export default function Attendees() {
  const [events, setEvents] = useState([])
  const [eventId, setEventId] = useState('')
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [ticket, setTicket] = useState('all')
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)
  const [eventsLoading, setEventsLoading] = useState(true)

  const limit = 20

  // Load only active events
  useEffect(() => {
    let active = true

    const loadEvents = async () => {
      try {
        setEventsLoading(true)

        const r = await api.get('/events')
        const list = Array.isArray(r.data.events)
          ? r.data.events
          : []

        // Defensive frontend filter.
        // The backend must also exclude deleted events.
        const activeEvents = list.filter(
          event => !event.deleted_at
        )

        if (!active) return

        setEvents(activeEvents)
        setEventId(activeEvents[0]?.id || '')
        setRows([])
        setTickets([])
        setError('')
      } catch (e) {
        if (active) {
          setError(getErrorMessage(e))
        }
      } finally {
        if (active) setEventsLoading(false)
      }
    }

    loadEvents()

    return () => {
      active = false
    }
  }, [])

  // Load tickets for selected active event
  useEffect(() => {
    if (!eventId) {
      setTickets([])
      return
    }

    let active = true

    const loadTickets = async () => {
      try {
        const r = await api.get(
          `/events/${eventId}/tickets`
        )

        if (active) {
          setTickets(
            r.data.categories || r.data.tickets || []
          )
        }
      } catch (e) {
        if (active) setTickets([])
      }
    }

    loadTickets()

    return () => {
      active = false
    }
  }, [eventId])

  // Load attendees
  useEffect(() => {
    if (!eventId) {
      setRows([])
      setLoading(false)
      return
    }

    let active = true

    const loadAttendees = async () => {
      try {
        setLoading(true)
        setError('')

        const params = {
          limit,
          offset
        }

        if (search) params.search = search
        if (status !== 'all') params.status = status
        if (ticket !== 'all') {
          params.ticket_category_id = ticket
        }

        const r = await api.get(
          `/events/${eventId}/attendees`,
          { params }
        )

        if (active) {
          setRows(
            r.data.attendees || r.data.registrations || []
          )
        }
      } catch (e) {
        if (active) {
          setRows([])
          setError(getErrorMessage(e))
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAttendees()

    return () => {
      active = false
    }
  }, [eventId, search, status, ticket, offset])

  // Change event
  const handleEventChange = (e) => {
    setEventId(e.target.value)
    setOffset(0)
    setRows([])
    setTickets([])
    setError('')
  }

  // Export CSV
  const exportCsv = async () => {
    if (!eventId) return

    try {
      const r = await api.get(
        `/events/${eventId}/attendees/export`,
        { responseType: 'blob' }
      )

      const url = URL.createObjectURL(
        new Blob([r.data], { type: 'text/csv' })
      )

      const a = document.createElement('a')
      a.href = url
      a.download = 'attendees.csv'
      a.click()

      URL.revokeObjectURL(url)
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-brand-600">
            PEOPLE
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Attendees
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review registrations and export your attendee list.
          </p>
        </div>

        <Button
          onClick={exportCsv}
          disabled={!eventId}
        >
          <Download size={16} />
          Export CSV
        </Button>
      </div>

      {error && (
        <div className="mt-5">
          <Alert>{error}</Alert>
        </div>
      )}

      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField
          label="Event"
          value={eventId}
          onChange={handleEventChange}
        >
          <option value="">Choose an event</option>

          {events.map(e => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </SelectField>

        <div className="relative self-end">
          <Search
            className="absolute left-3 top-3 text-slate-400"
            size={16}
          />

          <input
            className="input pl-9"
            placeholder="Search attendees"
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setOffset(0)
            }}
          />
        </div>

        <SelectField
          label="Registration status"
          value={status}
          onChange={e => {
            setStatus(e.target.value)
            setOffset(0)
          }}
        >
          <option value="all">All statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </SelectField>

        <SelectField
          label="Ticket category"
          value={ticket}
          onChange={e => {
            setTicket(e.target.value)
            setOffset(0)
          }}
        >
          <option value="all">All tickets</option>

          {tickets.map(t => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </SelectField>
      </div>

      {eventsLoading ? (
        <Spinner />
      ) : !eventId ? (
        <div className="mt-6">
          <EmptyState
            title="No active events found"
            description="Create or publish an active event before reviewing attendees."
          />
        </div>
      ) : loading ? (
        <Spinner />
      ) : rows.length ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  {[
                    'Participant',
                    'Email',
                    'Ticket',
                    'Status',
                    'Registration date',
                    'Registration #'
                  ].map(x => (
                    <th
                      key={x}
                      className="px-5 py-4 font-semibold"
                    >
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {rows.map(r => (
                  <tr
                    key={r.registration_id || r.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {r.participant_name || r.name}
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {r.email}
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {r.ticket_category_name || r.ticket_name || '—'}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        r.status === 'confirmed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : r.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                      }`}>
                        {r.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {r.registered_at
                        ? new Date(r.registered_at).toLocaleDateString()
                        : '—'}
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {r.registration_number || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
            <span className="text-xs text-slate-500">
              Showing {offset + 1}–{offset + rows.length}
            </span>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={offset === 0}
                onClick={() =>
                  setOffset(Math.max(0, offset - limit))
                }
              >
                Previous
              </Button>

              <Button
                variant="secondary"
                disabled={rows.length < limit}
                onClick={() => setOffset(offset + limit)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            title="No registrations found"
            description="Registrations for this event will appear here."
          />
        </div>
      )}
    </div>
  )
}

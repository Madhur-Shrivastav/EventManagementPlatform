import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Users, Radio, Clock3, Plus, ArrowUpRight, IndianRupee } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import { Button, Spinner, Alert, EmptyState } from '../components/UI'

const Stat = ({ icon: Icon, label, value, sub }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
        <Icon size={19} />
      </div>
    </div>
    <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
    <p className="mt-1 text-xs text-slate-400">{sub}</p>
  </div>
)

export default function Dashboard() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [totalRegistrations, setTotalRegistrations] = useState(null)
  const [totalRevenue, setTotalRevenue] = useState(null)

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get('/events')
        const activeEvents = (response.data.events || []).filter(
          event => !event.deleted_at
        )

        setEvents(activeEvents)

        const summaryResponse = await api.get('/public/payments/summary')
        setTotalRegistrations(Number(summaryResponse.data?.total_registrations || 0))
        setTotalRevenue(Number(summaryResponse.data?.total_revenue || 0))

      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const published = events.filter(event => event.status === 'published').length
  const drafts = events.filter(event => event.status === 'draft').length

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-brand-600">OVERVIEW</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Good to see you
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening across your events.
          </p>
        </div>
        <Link to="/app/events/new">
          <Button><Plus size={17} />Create event</Button>
        </Link>
      </div>

      {error && <div className="mt-6"><Alert>{error}</Alert></div>}

      {loading ? (
        <Spinner text="Loading your workspace..." />
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Stat icon={CalendarDays} label="Total events" value={events.length} sub="Active events in your workspace" />
            <Stat icon={Radio} label="Published" value={published} sub="Visible to participants" />
            <Stat icon={Clock3} label="Drafts" value={drafts} sub="Still being prepared" />
            <Stat icon={Users} label="Total registrations" value={totalRegistrations === null ? '—' : totalRegistrations.toLocaleString('en-IN')} sub="Across all your events" />
            <Stat
              icon={IndianRupee}
              label="Total revenue"
              value={totalRevenue === null ? '—' : new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 2
              }).format(totalRevenue)}
              sub="Captured payments across your events"
            />
          </div>

          <div className="mt-9">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recent events</h2>
                <p className="mt-1 text-sm text-slate-500">Your latest event activity.</p>
              </div>
              <Link to="/app/events" className="flex items-center gap-1 text-sm font-semibold text-brand-600">
                All events <ArrowUpRight size={16} />
              </Link>
            </div>

            {events.length ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {events.slice(0, 6).map(event => (
                  <Link
                    key={event.id}
                    to={`/app/events/${event.id}/studio`}
                    className="flex flex-col gap-3 border-b border-slate-100 p-5 last:border-0 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">{event.name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {event.category || 'Uncategorized'} · {event.venue || event.address || 'Venue not set'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500">
                        {event.start_time ? new Date(event.start_time).toLocaleDateString() : ''}
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        event.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {event.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Your first event starts here"
                description="Create an event and customize its registration experience."
                action={
                  <Link to="/app/events/new">
                    <Button><Plus size={16} />Create your first event</Button>
                  </Link>
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  )
}

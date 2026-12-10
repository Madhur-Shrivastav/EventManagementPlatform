import { CalendarDays, Radio, Clock3, Plus, ArrowUpRight } from 'lucide-react'
import { ButtonLink, PageHeader, Spinner, Alert, EmptyState } from '../components/UI'
import EventRow from '../components/EventRow'
import { useEvents } from '../utils/useEvents'
import { getEventId } from '../utils/events'

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="rounded-xl bg-brand-50 p-3 text-brand-600"><Icon size={20} /></div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { events, loading, error } = useEvents()
  const countByStatus = status => events.filter(event => event.status === status).length

  const createButton = (
    <ButtonLink to="/app/events/new" className="w-full sm:w-auto"><Plus size={17} />Create event</ButtonLink>
  )

  return (
    <div className="space-y-8">
      <PageHeader title="Overview" description="What's happening across your events." actions={createButton} />

      {error && <Alert>{error}</Alert>}

      {loading ? <Spinner text="Loading your workspace..." /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={CalendarDays} label="Total events" value={events.length} />
            <StatCard icon={Radio} label="Published" value={countByStatus('published')} />
            <StatCard icon={Clock3} label="Drafts" value={countByStatus('draft')} />
          </div>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Recent events</h2>
              <ButtonLink to="/app/events" variant="ghost">All events<ArrowUpRight size={16} /></ButtonLink>
            </div>

            {events.length ? (
              <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                {events.slice(0, 6).map(event => (
                  <EventRow key={getEventId(event)} event={event}>
                    <ButtonLink to={`/app/events/${getEventId(event)}/studio`} variant="secondary">Manage</ButtonLink>
                  </EventRow>
                ))}
              </ul>
            ) : (
              <EmptyState title="Your first event starts here" description="Create an event and customize its registration experience." action={createButton} />
            )}
          </section>
        </>
      )}
    </div>
  )
}

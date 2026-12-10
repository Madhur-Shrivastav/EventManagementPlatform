import { CalendarDays, MapPin } from 'lucide-react'
import { StatusBadge } from './UI'
import { formatDate, getLocation } from '../utils/events'

export default function EventRow({ event, children }) {
  return (
    <li className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="break-words font-semibold text-slate-900">{event.name}</h3>
          <StatusBadge status={event.status} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
          <span className="flex items-center gap-1"><CalendarDays size={13} />{formatDate(event.start_time)}</span>
          <span className="flex items-center gap-1"><MapPin size={13} />{getLocation(event)}</span>
          {event.category && <span>{event.category}</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </li>
  )
}

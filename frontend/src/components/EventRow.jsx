
import { CalendarDays, MapPin, Image as ImageIcon } from 'lucide-react'
import { StatusBadge } from './UI'
import { formatDate, getLocation } from '../utils/events'

const CLOUDFRONT_URL = 'https://d2vu0dp6kv8l66.cloudfront.net'

export default function EventRow({ event, children }) {
  const bannerUrl =
    event.banner_url ||
    (event.banner_s3_key
      ? `${CLOUDFRONT_URL}/${event.banner_s3_key}`
      : null)

  return (
    <li className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          {bannerUrl ? (
            <img
              src={bannerUrl}
              alt={`${event.name} banner`}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={e => {
                e.currentTarget.style.display = 'none'
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <ImageIcon size={25} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words font-semibold text-slate-900">
              {event.name}
            </h3>
            <StatusBadge status={event.status} />
          </div>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <CalendarDays size={13} />
              {formatDate(event.start_time)}
            </span>

            <span className="flex items-center gap-1">
              <MapPin size={13} />
              {getLocation(event)}
            </span>

            {event.category && <span>{event.category}</span>}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {children}
      </div>
    </li>
  )
}

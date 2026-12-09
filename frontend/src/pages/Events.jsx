import { Link } from "react-router-dom";
import { CirclePlus, Search, Filter, MapPin, CalendarDays, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { demoEvents } from "../data/demo";

export default function Events() {
  const [query,setQuery] = useState("");
  const filtered = demoEvents.filter(e=>e.title.toLowerCase().includes(query.toLowerCase()));
  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="text-sm text-slate-500">All the events created by your organization.</p></div><Link to="/events/new" className="primary-btn"><CirclePlus size={17}/>Create event</Link></div>
    <div className="panel overflow-hidden"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row"><div className="search-box flex-1"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search events..."/></div><button className="secondary-btn"><Filter size={15}/>Filters</button></div>
      <div className="divide-y divide-slate-100">{filtered.map(e=><div key={e.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"><div className={`event-thumb thumb-${e.accent}`}><CalendarDays size={22}/><span>{new Date(e.date+"T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}</span></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-slate-900">{e.title}</h3><span className={`status status-${e.status.toLowerCase()}`}>{e.status}</span></div><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><MapPin size={12}/>{e.venue}</p><p className="mt-2 text-xs text-slate-500">{e.registrations} registrations · {e.capacity-e.registrations} seats remaining</p></div><Link to={`/events/${e.id}`} className="secondary-btn">Manage event <ArrowUpRight size={14}/></Link></div>)}</div>
      {filtered.length===0&&<div className="p-12 text-center text-sm text-slate-500">No events match your search.</div>}
    </div>
  </div>;
}

import { ArrowUpRight, CalendarDays, CirclePlus, Clock3, Users, Ticket, MapPin, MoreHorizontal, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";
import { demoEvents, demoRegistrations } from "../data/demo";

const prettyDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function Dashboard() {
  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-500">Here's what's happening with your events.</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Good evening, Admin <span>✦</span></h2></div><Link to="/events/new" className="primary-btn"><CirclePlus size={17}/>Create an event</Link></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total registrations" value="498" change="+12.8%" icon={Users} tone="violet"/>
      <StatCard label="Active events" value="2" change="+1 this month" icon={CalendarDays} tone="blue"/>
      <StatCard label="Events created" value="12" change="+2 this month" icon={Ticket} tone="orange"/>
      <StatCard label="Upcoming events" value="3" change="Next in 20 days" icon={Clock3} tone="green"/>
    </div>
    <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6"><div><h3 className="font-bold text-slate-900">Your events</h3><p className="mt-1 text-xs text-slate-400">Track and manage your published events</p></div><Link to="/events" className="text-xs font-semibold text-violet-700 hover:text-violet-900">View all <ArrowUpRight size={13} className="inline"/></Link></div>
        <div className="divide-y divide-slate-100">{demoEvents.map((event) => <div key={event.id} className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:px-6"><div className={`event-thumb thumb-${event.accent}`}><CalendarDays size={22}/><span>{new Date(event.date+"T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}</span></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h4 className="truncate text-sm font-semibold text-slate-900">{event.title}</h4><span className={`status status-${event.status.toLowerCase()}`}>{event.status}</span></div><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><MapPin size={12}/>{event.venue}</p><div className="mt-3 flex items-center gap-3"><div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-violet-500" style={{width:`${event.registrations/event.capacity*100}%`}}/></div><span className="text-[11px] text-slate-500">{event.registrations}/{event.capacity} registered</span></div></div><Link to={`/events/${event.id}`} className="icon-btn self-end sm:self-center" aria-label="Manage event"><ArrowRight size={17}/></Link></div>)}</div>
      </section>
      <section className="panel">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5"><div><h3 className="font-bold text-slate-900">Recent registrations</h3><p className="mt-1 text-xs text-slate-400">Latest attendee activity</p></div><button className="icon-btn"><MoreHorizontal size={18}/></button></div>
        <div className="divide-y divide-slate-100">{demoRegistrations.slice(0,4).map((person,i)=><div key={person.id} className="flex items-center gap-3 px-5 py-4"><div className={`person-avatar person-${i}`}>{person.name.split(" ").map(n=>n[0]).join("")}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{person.name}</p><p className="truncate text-xs text-slate-400">{person.email}</p></div><div className="text-right"><p className="text-xs font-semibold text-slate-700">{person.ticket}</p><p className="mt-1 text-[10px] text-slate-400">{person.date}</p></div></div>)}</div>
        <div className="border-t border-slate-100 p-4"><Link to="/attendees" className="flex items-center justify-center gap-2 text-xs font-semibold text-violet-700">View all attendees <ArrowRight size={14}/></Link></div>
      </section>
    </div>
    <section className="panel p-5 sm:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h3 className="font-bold text-slate-900">Build your next event</h3><p className="mt-1 text-sm text-slate-500">Create a beautiful landing page and start accepting registrations.</p></div><Link to="/events/new" className="secondary-btn">Start creating <ArrowUpRight size={15}/></Link></div></section>
  </div>;
}

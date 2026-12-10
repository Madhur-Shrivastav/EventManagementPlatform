import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { CalendarDays, LayoutDashboard, Ticket, Users, LogOut, Menu, X, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import ThemeToggle from './ThemeToggle'

const links = [
  { to:'/app', label:'Overview', icon:LayoutDashboard, end:true },
  { to:'/app/events', label:'Events', icon:CalendarDays },
  { to:'/app/attendees', label:'Attendees', icon:Users },
]
export default function Layout() {
  const { user, logout } = useAuth(); const navigate=useNavigate(); const [open,setOpen]=useState(false)
  const name=user?.full_name || user?.name || user?.email || 'Workspace'
  const signOut=()=>{logout();navigate('/auth')}
  return <div className="min-h-screen bg-slate-50 lg:flex">
    {open && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={()=>setOpen(false)}/>}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:w-64 lg:translate-x-0 ${open?'translate-x-0':'-translate-x-full'}`}>
      <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6"><div className="flex items-center gap-2.5"><div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white"><Sparkles size={19}/></div><span className="text-lg font-bold tracking-tight text-slate-900">Gatherly</span></div><button className="lg:hidden" onClick={()=>setOpen(false)}><X/></button></div>
      <div className="px-4 pt-7"><p className="px-3 text-[11px] font-bold uppercase tracking-[.16em] text-slate-400">Workspace</p><nav className="mt-3 space-y-1">{links.map(({to,label,icon:Icon,end})=><NavLink key={to} to={to} end={end} onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive?'bg-brand-50 text-brand-700':'text-slate-600 hover:bg-slate-50'}`}><Icon size={18}/>{label}</NavLink>)}</nav></div>
      <div className="mt-auto border-t border-slate-100 p-4"><div className="mb-3 rounded-xl bg-slate-50 p-3"><p className="truncate text-sm font-semibold text-slate-800">{name}</p><p className="mt-0.5 text-xs capitalize text-slate-500">{user?.role || 'Organization'}</p></div><button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600"><LogOut size={18}/>Sign out</button></div>
    </aside>
    <main className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8"><button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={()=>setOpen(true)}><Menu size={20}/></button><div className="hidden text-sm text-slate-500 lg:block">Your events, all in one place.</div><div className="ml-auto flex items-center gap-3"><ThemeToggle/><span className="hidden text-sm font-medium text-slate-600 sm:block">{name}</span><div className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">{String(name).charAt(0).toUpperCase()}</div></div></header><div className="mx-auto max-w-7xl p-4 sm:p-8"><Outlet/></div></main>
  </div>
}

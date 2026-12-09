import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CalendarDays, ChartNoAxesCombined, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Plus, Settings, Ticket, Users, WandSparkles } from "lucide-react";

const nav = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Events", to: "/events", icon: CalendarDays },
  { label: "Attendees", to: "/attendees", icon: Users },
  { label: "Analytics", to: "/analytics", icon: ChartNoAxesCombined },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const title = location.pathname === "/" ? "Overview" :
    location.pathname.startsWith("/events/new") ? "Create event" :
    location.pathname.startsWith("/events/") ? "Event studio" :
    location.pathname.slice(1).replaceAll("-", " ").replace(/^\w/, c => c.toUpperCase());

  return (
    <div className="min-h-screen bg-[#f7f8fc] lg:flex">
      <aside className="sidebar">
        <div className="flex items-center gap-3 px-6 py-7">
          <div className="brand-mark"><Ticket size={20}/></div>
          <div><div className="text-white text-xl font-bold tracking-tight">gather<span className="text-violet-400">.</span></div><div className="text-[10px] uppercase tracking-[.2em] text-slate-500">Event workspace</div></div>
        </div>
        <div className="px-4 pb-5">
          <div className="org-switch"><div className="org-avatar">A</div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-white truncate">Acme Organization</p><p className="text-xs text-slate-400">Free workspace</p></div><ChevronDown size={15} className="text-slate-400"/></div>
        </div>
        <div className="px-6 pt-5 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Workspace</div>
        <nav className="space-y-1 px-3">
          {nav.map(({label,to,icon:Icon}) => <NavLink key={to} to={to} end={to==="/"} className={({isActive}) => `nav-link ${isActive ? "nav-link-active" : ""}`}><Icon size={18}/>{label}</NavLink>)}
        </nav>
        <div className="px-6 pt-8 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Manage</div>
        <nav className="space-y-1 px-3">
          <NavLink to="/settings" className={({isActive}) => `nav-link ${isActive ? "nav-link-active" : ""}`}><Settings size={18}/>Settings</NavLink>
          <a className="nav-link" href="mailto:support@example.com"><CircleHelp size={18}/>Help & support</a>
        </nav>
        <div className="mt-auto p-4">
          <div className="upgrade-card"><div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white"><WandSparkles size={16}/>Unlock more</div><p className="text-xs leading-5 text-slate-400">Create memorable events with more customization.</p><button className="mt-3 w-full rounded-lg bg-white/10 py-2 text-xs font-semibold text-white hover:bg-white/15">Explore plans</button></div>
          <div className="mt-4 flex items-center gap-3 border-t border-white/10 px-2 pt-4"><div className="user-avatar">MS</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">Workspace Admin</p><p className="text-xs text-slate-500">admin@acme.com</p></div><button title="Sign out (demo)" onClick={() => { localStorage.removeItem("demo_session"); navigate("/login"); }}><LogOut size={16} className="text-slate-500"/></button></div>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="topbar"><div><p className="text-xs text-slate-400">Workspace / <span className="text-slate-600">{title}</span></p><h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{title}</h1></div><div className="flex items-center gap-3"><span className="hidden text-xs text-slate-500 sm:block">Tuesday, December 8, 2026</span><div className="user-avatar user-avatar-light">MS</div></div></header>
        <div className="mx-auto max-w-[1440px] p-5 sm:p-8"><Outlet/></div>
      </main>
    </div>
  );
}

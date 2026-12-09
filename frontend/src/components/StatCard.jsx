export default function StatCard({ label, value, change, icon: Icon, tone = "violet" }) {
  return <div className="panel p-5"><div className="flex items-start justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><div className={`stat-icon stat-${tone}`}><Icon size={19}/></div></div><div className="mt-4 flex items-end gap-2"><p className="text-3xl font-bold tracking-tight text-slate-900">{value}</p><span className="mb-1 text-xs font-semibold text-emerald-600">{change}</span></div><p className="mt-1 text-xs text-slate-400">Compared with last month</p></div>;
}

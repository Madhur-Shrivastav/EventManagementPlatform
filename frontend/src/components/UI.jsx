import { Link } from 'react-router-dom'
import { LoaderCircle, AlertCircle, CheckCircle2 } from 'lucide-react'
const buttonStyles = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm',
  secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',
  danger: 'bg-rose-50 text-rose-700 hover:bg-rose-100',
  ghost: 'text-slate-600 hover:bg-slate-100',
}

const buttonClass = (variant, className) =>
  `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-50 ${buttonStyles[variant]} ${className}`

export function Button({ children, variant = 'primary', className = '', loading = false, disabled, ...props }) {
  return (
    <button {...props} className={buttonClass(variant, className)} disabled={loading || disabled}>
      {loading && <LoaderCircle size={16} className="animate-spin" />}
      {children}
    </button>
  )
}

export function ButtonLink({ variant = 'primary', className = '', ...props }) {
  return <Link {...props} className={buttonClass(variant, className)} />
}

export function PageHeader({ title, description, actions }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

export function StatusBadge({ status }) {
  const tone = {
    published: 'bg-emerald-50 text-emerald-700',
    confirmed: 'bg-emerald-50 text-emerald-700',
    cancelled: 'bg-rose-50 text-rose-700',
  }[status] || 'bg-amber-50 text-amber-700'

  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${tone}`}>{status || 'unknown'}</span>
}

export function Field({ label, error, className='', ...props }) { return <label className={`block ${className}`}><span className="mb-1.5 block text-sm font-medium text-slate-700">{label}{props.required && <span className="text-rose-500"> *</span>}</span><input className="input" {...props}/>{error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}</label> }
export function SelectField({ label, children, className='', ...props }) { return <label className={`block ${className}`}><span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span><select className="input" {...props}>{children}</select></label> }
export function TextareaField({ label, className='', ...props }) { return <label className={`block ${className}`}><span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span><textarea className="input min-h-28 resize-y" {...props}/></label> }
export function Spinner({ text='Loading...' }) { return <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={18}/>{text}</div> }
export function Alert({ children, type='error' }) { const good=type==='success'; return <div className={`flex items-start gap-2 rounded-xl p-3 text-sm ${good?'bg-emerald-50 text-emerald-700':'bg-rose-50 text-rose-700'}`}>{good?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}<span>{children}</span></div> }
export function EmptyState({ title, description, action }) { return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><h3 className="font-semibold text-slate-800">{title}</h3><p className="mt-1 text-sm text-slate-500">{description}</p>{action && <div className="mt-5">{action}</div>}</div> }
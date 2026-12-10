import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarDays, ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { Button, Field, Alert } from '../components/UI'
import ThemeToggle from '../components/ThemeToggle'
import { getErrorMessage } from '../api/client'

const COPY = {
  login: {
    title: 'Welcome back',
    description: 'Sign in to manage your events.',
    submit: 'Sign in',
    switchPrompt: "Don't have an account?",
    switchAction: 'Create one',
  },
  signup: {
    title: 'Create your workspace',
    description: 'Get started with your organization account.',
    submit: 'Create account',
    switchPrompt: 'Already have an account?',
    switchAction: 'Sign in',
  },
}

const EMPTY_FORM = { organization_name: '', full_name: '', email: '', password: '' }

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white"><Sparkles size={20} /></div>
      <span className="text-xl font-bold">Gatherly</span>
    </div>
  )
}

function HeroPanel() {
  return (
    <section className="hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <Brand />
      <div className="max-w-lg">
        <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">Bring people together. Make it memorable.</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">Create beautiful event pages, manage registrations and keep every attendee in sync.</p>
        <p className="mt-10 flex items-center gap-3 text-sm text-slate-300"><CalendarDays size={18} />One workspace for every event</p>
      </div>
      <p className="text-xs text-slate-500">© {new Date().getFullYear()} Gatherly</p>
    </section>
  )
}

export default function Auth() {
  const [params] = useSearchParams()
  const [mode, setMode] = useState(params.get('mode') === 'signup' ? 'signup' : 'login')
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, signup } = useAuth()
  const navigate = useNavigate()

  const isSignup = mode === 'signup'
  const copy = COPY[mode]

  const handleChange = ({ target }) =>
    setForm(current => ({ ...current, [target.name]: target.value }))

  const switchMode = () => {
    setMode(isSignup ? 'login' : 'signup')
    setError('')
  }

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isSignup) await signup(form)
      await login({ email: form.email, password: form.password })
      navigate('/app')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const fieldProps = name => ({ name, value: form[name], onChange: handleChange, required: true })

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <HeroPanel />

      <main className="relative flex items-center justify-center px-5 py-20">
        <div className="absolute right-4 top-4"><ThemeToggle /></div>

        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Brand /></div>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{copy.title}</h2>
          <p className="mt-2 text-sm text-slate-500">{copy.description}</p>

          <div className="mt-5 space-y-3">
            {params.get('expired') && <Alert>Your session expired. Please sign in again.</Alert>}
            {error && <Alert>{error}</Alert>}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {isSignup && (
              <>
                <Field label="Organization name" placeholder="Acme Events" autoComplete="organization" {...fieldProps('organization_name')} />
                <Field label="Your full name" placeholder="Alex Morgan" autoComplete="name" {...fieldProps('full_name')} />
              </>
            )}
            <Field label="Work email" type="email" placeholder="you@company.com" autoComplete="email" {...fieldProps('email')} />
            <Field label="Password" type="password" placeholder="Enter your password" minLength={6} autoComplete={isSignup ? 'new-password' : 'current-password'} {...fieldProps('password')} />
            <Button type="submit" loading={loading} className="w-full py-3">
              {copy.submit}<ArrowRight size={17} />
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            {copy.switchPrompt}{' '}
            <button type="button" onClick={switchMode} className="font-semibold text-brand-600 hover:text-brand-700">{copy.switchAction}</button>
          </p>
          <Link to="/" className="mt-6 block text-center text-xs text-slate-400">Back to event platform</Link>
        </div>
      </main>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  CalendarDays,
  MapPin,
  Ticket,
  CheckCircle2,
  Sparkles,
  RefreshCw
} from 'lucide-react'

import api, { getErrorMessage } from '../api/client'

import {
  Button,
  Field,
  TextareaField,
  SelectField,
  Spinner,
  Alert
} from '../components/UI'

export default function PublicEvent() {
  const { slug } = useParams()

  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

  const [ticket, setTicket] = useState('')
  const [ticketCategories, setTicketCategories] = useState([])
  const [answers, setAnswers] = useState({})

  const [participant, setParticipant] = useState({
    participant_name: '',
    email: '',
    phone: ''
  })

  const [sending, setSending] = useState(false)

  const fetchEvent = async () => {
  setLoading(true)
  setError("")
  setEvent(null)
  setTicketCategories([])
  setTicket("")

  try {
    const response = await api.get(`/public/events/${slug}`)
    const data = response.data

    const rows = Array.isArray(data)
      ? data
      : Array.isArray(data.event)
        ? data.event
        : null

    let eventData
    let categories = []

    if (rows) {
      categories = rows.map(ticket => ({
        id: ticket.ticket_id,
        name: ticket.ticket_name,
        price: ticket.price,
        capacity: ticket.capacity,
        is_active: ticket.is_active,
        registration_start: ticket.registration_start,
        registration_end: ticket.registration_end,
      }))

      eventData = {
        id: rows[0]?.event_id,
        name: rows[0]?.event_name,
        slug: rows[0]?.slug,
        status: rows[0]?.event_status,
        ticket_categories: categories,
      }
    } else {
      eventData = data.event || data

      const rawCategories =
        eventData.ticket_categories || eventData.tickets || []

      categories = rawCategories.map(ticket => ({
        ...ticket,
        id: ticket.id || ticket.ticket_id,
        name: ticket.name || ticket.ticket_name,
      }))
    }

    const activeCategories = categories.filter(
      item => item.is_active !== false
    )

    setEvent(eventData)
    setTicketCategories(activeCategories)
    setTicket(activeCategories[0]?.id || "")

  } catch (err) {
    console.error("Failed to load public event:", err)
    setError(getErrorMessage(err))
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    fetchEvent()
  }, [slug])

  const fields =
    event?.registration_form?.fields ||
    event?.form?.fields ||
    event?.fields ||
    []

  const sections = (
    event?.page?.sections ||
    event?.sections ||
    []
  ).filter(section => section.is_visible !== false)

  const categories = ticketCategories

  const updateParticipant = (field, value) => {
    setParticipant(previous => ({
      ...previous,
      [field]: value
    }))
  }

  const updateAnswer = (fieldId, value) => {
    setAnswers(previous => ({
      ...previous,
      [fieldId]: value
    }))
  }

  const validateForm = () => {
    if (!ticket) {
      return 'Please select a ticket category.'
    }

    if (!participant.participant_name.trim()) {
      return 'Please enter your full name.'
    }

    if (!participant.email.trim()) {
      return 'Please enter your email address.'
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(participant.email.trim())) {
      return 'Please enter a valid email address.'
    }

    for (const field of fields) {
      if (!field.is_required) continue

      const value = answers[field.id]

      if (
        value === undefined ||
        value === null ||
        String(value).trim() === ''
      ) {
        return `Please complete the required field: ${field.label}`
      }
    }

    return ''
  }

  const submit = async (e) => {
    e.preventDefault()

    if (sending || success) return

    setError('')

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    setSending(true)

    try {
      const payload = {
        ticket_category_id: ticket,
        participant_name: participant.participant_name.trim(),
        email: participant.email.trim(),
        phone: participant.phone.trim() || null,

        // Important: SQL expects field_id, not form_field_id.
        answers: fields.map(field => ({
          field_id: field.id,
          answer: answers[field.id] ?? ''
        }))
      }

      const response = await api.post(
        `/public/events/${event.id}/register`,
        payload
      )

      setSuccess(response.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Spinner text="Loading event..." />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 p-6">
        <div className="w-full max-w-md space-y-4">
          <Alert>{error || 'Event could not be found.'}</Alert>

          <Button
            type="button"
            onClick={fetchEvent}
            className="w-full"
          >
            <RefreshCw size={16} className="mr-2" />
            Try again
          </Button>
        </div>
      </div>
    )
  }

  if (success) {
    const registrationNumber =
      success.registration_number ||
      success.registration?.registration_number

    const isPending = success.status === 'pending'

    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 p-6">
        <div className="w-full max-w-lg rounded-3xl bg-white p-10 text-center shadow-soft">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={34} />
          </div>

          <h1 className="mt-5 text-2xl font-bold">
            {isPending
              ? 'Registration received!'
              : 'Registration confirmed!'}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isPending
              ? 'Your registration has been received. Payment is still pending.'
              : 'Your registration has been submitted successfully.'}
          </p>

          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
            <p className="text-slate-500">
              Registration number
            </p>

            <strong className="mt-1 block">
              {registrationNumber || 'Please check your registration details'}
            </strong>
          </div>

          {success.message && (
            <p className="mt-4 text-sm text-slate-500">
              {success.message}
            </p>
          )}

          <p className="mt-5 text-xs text-slate-400">
            If an email address was provided, a confirmation or
            registration notification may also be sent.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
            <Sparkles size={18} />
          </div>

          <span className="font-bold">
            Gatherly Events
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">

        <section className="overflow-hidden rounded-3xl bg-slate-950 px-7 py-14 text-white sm:px-12">

          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-300">
            {event.category || 'Featured event'}
          </p>

          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            {event.name}
          </h1>

          <p className="mt-5 max-w-2xl whitespace-pre-wrap text-slate-300">
            {event.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-300">

            {event.start_time && (
              <span className="flex items-center gap-2">
                <CalendarDays size={17} />
                {new Date(event.start_time).toLocaleString()}
              </span>
            )}

            {(event.venue || event.address) && (
              <span className="flex items-center gap-2">
                <MapPin size={17} />
                {event.venue || event.address}
              </span>
            )}

          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_390px]">

          <section className="space-y-5">

            {sections.map((section, index) => (
              <article
                key={section.id || index}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <h2 className="text-xl font-bold">
                  {section.title}
                </h2>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {section.content?.body ||
                    section.content?.description ||
                    ''}
                </p>
              </article>
            ))}

          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-2">
              <Ticket className="text-brand-600" size={19} />

              <h2 className="text-xl font-bold">
                Register now
              </h2>
            </div>

            {error && (
              <div className="mt-4">
                <Alert>{error}</Alert>
              </div>
            )}

            <form
              onSubmit={submit}
              className="mt-5 space-y-4"
            >

              <SelectField
                label="Ticket category"
                value={ticket}
                onChange={e => setTicket(e.target.value)}
                required
              >
                <option value="">
                  Choose a ticket
                </option>

                {categories.map(category => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name} · {
                      Number(category.price) === 0
                        ? 'Free'
                        : `₹${category.price}`
                    }
                  </option>
                ))}
              </SelectField>

              {categories.length === 0 && (
                <p className="text-sm text-red-500">
                  No tickets are currently available.
                </p>
              )}

              <Field
                label="Full name"
                required
                value={participant.participant_name}
                onChange={e =>
                  updateParticipant(
                    'participant_name',
                    e.target.value
                  )
                }
              />

              <Field
                label="Email address"
                type="email"
                required
                value={participant.email}
                onChange={e =>
                  updateParticipant('email', e.target.value)
                }
              />

              <Field
                label="Phone"
                type="tel"
                value={participant.phone}
                onChange={e =>
                  updateParticipant('phone', e.target.value)
                }
              />

              {fields.map(field => (
                <div key={field.id}>

                  {field.field_type === 'textarea' ? (
                    <TextareaField
                      label={field.label}
                      required={field.is_required}
                      value={answers[field.id] || ''}
                      onChange={e =>
                        updateAnswer(field.id, e.target.value)
                      }
                    />
                  ) : (
                    ['dropdown', 'radio'].includes(field.field_type) ? (
                      <SelectField
                        label={field.label}
                        value={answers[field.id] || ''}
                        required={field.is_required}
                        onChange={e =>
                          updateAnswer(field.id, e.target.value)
                        }
                      >
                        <option value="">
                          Select...
                        </option>

                        {(field.options || []).map((option, index) => (
                          <option
                            key={option.id || index}
                            value={option.option_label || option}
                          >
                            {option.option_label || option}
                          </option>
                        ))}
                      </SelectField>
                    ) : (
                      <Field
                        label={field.label}
                        required={field.is_required}
                        type={
                          field.field_type === 'number'
                            ? 'number'
                            : field.field_type === 'date'
                              ? 'date'
                              : field.field_type === 'email'
                                ? 'email'
                                : 'text'
                        }
                        value={answers[field.id] || ''}
                        onChange={e =>
                          updateAnswer(field.id, e.target.value)
                        }
                        placeholder={field.placeholder || ''}
                      />
                    )
                  )}

                </div>
              ))}

              <Button
                type="submit"
                loading={sending}
                disabled={
                  sending ||
                  !ticket ||
                  categories.length === 0
                }
                className="w-full"
              >
                {sending
                  ? 'Submitting registration...'
                  : 'Complete registration'}
              </Button>

              <p className="text-center text-xs text-slate-400">
                By registering, you agree to share your details
                with the event organizer.
              </p>

            </form>
          </aside>

        </div>
      </main>
    </div>
  )
}

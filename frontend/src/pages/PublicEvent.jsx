
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  CalendarDays,
  MapPin,
  Ticket,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  CreditCard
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

function loadRazorpayScript() {
  return new Promise(resolve => {
    if (window.Razorpay) {
      resolve(true)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)

    document.body.appendChild(script)
  })
}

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
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [verificationPayload, setVerificationPayload] = useState(null)

  const fetchEvent = async () => {
    setLoading(true)
    setError('')
    setEvent(null)
    setTicketCategories([])
    setTicket('')

    try {
      const response = await api.get(`/public/events/${slug}`)
      const data = response.data

      const eventData = data.event || {}
      const rawCategories = data.tickets || []

      const activeCategories = rawCategories
        .filter(item => item.is_active !== false)
        .map(item => ({
          ...item,
          id: item.id || item.ticket_id,
          name: item.name || item.ticket_name
        }))

      setEvent({
        ...eventData,
        id: eventData.id || eventData.event_id,
        // get_public_event returns page and form beside event.
        // Preserve them so dynamic registration fields (e.g. PAN) render.
        page: data.page || eventData.page || null,
        form: data.form || eventData.form || null,
        registration_form:
          data.registration_form || eventData.registration_form || null,
        // Also support APIs that return the fields array directly.
        fields:
          data.form?.fields ||
          data.registration_form?.fields ||
          eventData.fields ||
          [],
        ticket_categories: activeCategories
      })

      setTicketCategories(activeCategories)
      setTicket(activeCategories[0]?.id || '')

    } catch (err) {
      console.error('Failed to load public event:', err)
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvent()
  }, [slug])

  const allFields =
  event?.registration_form?.fields ||
  event?.form?.fields ||
  event?.fields ||
  []

const standardFields = [
  'name',
  'full name',
  'participant name',
  'email',
  'email address',
  'phone',
  'phone number',
  'phone no',
  'phone no.',
  'mobile',
  'mobile number'
]

const normalizeLabel = label =>
  (label || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')

const fields = allFields.filter(field =>
  !standardFields.includes(normalizeLabel(field.label))
)

  const sections = (
    event?.page?.sections ||
    event?.sections ||
    []
  ).filter(section => section.is_visible !== false)

  const categories = ticketCategories

  const selectedTicket = categories.find(
    category => category.id === ticket
  )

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

  const getFieldAnswer = field => {
    const label = field.label?.trim().toLowerCase()

    if (label === 'full name') {
      return participant.participant_name
    }

    if (label === 'email' || label === 'email address') {
      return participant.email
    }

    if (label === 'phone' || label === 'phone number') {
      return participant.phone
    }

    return answers[field.id] ?? ''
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

      const value = getFieldAnswer(field)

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

  // --------------------------------------------------
  // VERIFY RAZORPAY PAYMENT
  // --------------------------------------------------

  const verifyPayment = async (paymentResponse, registrationOverride = null) => {
    setPaymentLoading(true)
    setPaymentError('')

    const registration = registrationOverride || success
    const registrationId = registration?.registration_id || registration?.id

    if (!registrationId) {
      setPaymentError('Registration ID is missing. Please contact the event organizer.')
      setPaymentLoading(false)
      return
    }

    try {
      const response = await api.post(
        '/public/payments/verify',
        {
          registration_id: registrationId,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_order_id: paymentResponse.razorpay_order_id,
          razorpay_signature: paymentResponse.razorpay_signature
        }
      )

      setSuccess(previous => ({
        ...(previous || registration),
        ...response.data,
        status: 'confirmed',
        message: response.data.message ||
          'Payment verified and registration confirmed.'
      }))

      setVerificationPayload(null)
      setPaymentError('')

    } catch (err) {
      console.error('Payment verification failed:', err)

      // Retain the successful checkout response so verification
      // can be retried without asking the participant to pay again.
      setVerificationPayload(paymentResponse)

      setPaymentError(
        'Payment may have succeeded, but confirmation could not be completed. Please retry verification.'
      )
    } finally {
      setPaymentLoading(false)
    }
  }

  // --------------------------------------------------
  // CREATE ORDER AND OPEN RAZORPAY CHECKOUT
  // --------------------------------------------------

  const startPayment = async (registrationOverride = null) => {
    if (paymentLoading) return

    const registration = registrationOverride || success
    const registrationId = registration?.registration_id || registration?.id

    if (!registrationId) {
      setPaymentError('Registration ID is missing. Please contact the event organizer.')
      return
    }

    setPaymentLoading(true)
    setPaymentError('')

    try {
      const loaded = await loadRazorpayScript()

      if (!loaded) {
        throw new Error('Unable to load Razorpay Checkout. Please try again.')
      }

      const orderResponse = await api.post(
        '/public/payments/create-order',
        {
          registration_id: registrationId
        }
      )

      const order = orderResponse.data

      const options = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'Evently Events',
        description: event.name,
        order_id: order.order_id,

        prefill: {
          name: participant.participant_name,
          email: participant.email,
          contact: participant.phone
        },

        notes: {
          registration_id: registrationId
        },

        theme: {
          color: '#4f46e5'
        },

        handler: async function (paymentResponse) {
          await verifyPayment(paymentResponse, registration)
        },

        modal: {
          ondismiss: function () {
            setPaymentLoading(false)
            setPaymentError(
              'Payment was not completed. Your registration is still pending. You can try again.'
            )
          }
        }
      }

      const checkout = new window.Razorpay(options)

      checkout.on('payment.failed', function (response) {
        setPaymentLoading(false)

        setPaymentError(
          response.error?.description ||
          'Payment failed. Your registration is still pending. Please try again.'
        )
      })

      checkout.open()

    } catch (err) {
      console.error('Unable to start payment:', err)
      const statusCode = err.response?.status
      setPaymentError(getErrorMessage(err))
      setPaymentLoading(false)

      if (statusCode === 410) {
        // Keep participant details and answers in state so they can submit again.
        setSuccess(null)
        setError('Your 15-minute ticket reservation expired. Submit the form again to create a fresh reservation.')
      }
    }
  }

  // --------------------------------------------------
  // SUBMIT REGISTRATION
  // --------------------------------------------------

  const submit = async e => {
    e.preventDefault()

    if (sending || success) return

    setError('')
    setPaymentError('')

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

        answers: fields.map(field => ({
          field_id: field.id,
          answer: getFieldAnswer(field)
        }))
      }

      const response = await api.post(
        `/public/events/${event.id}/register`,
        payload
      )

      const registration = response.data
      setSuccess(registration)

      // Paid registrations start as pending.
      // Free registrations are already confirmed by the backend.
      if (registration.status === 'pending') {
        await startPayment(registration)
      }

    } catch (err) {
      console.error('Registration failed:', err)
      setError(getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Spinner text="Loading event..." />
      </div>
    )
  }

  // --------------------------------------------------
  // EVENT NOT FOUND
  // --------------------------------------------------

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

  // --------------------------------------------------
  // REGISTRATION SUCCESS / PAYMENT SCREEN
  // --------------------------------------------------

  if (success) {
    const registrationNumber =
      success.registration_number ||
      success.registration?.registration_number

    const isPending = success.status === 'pending'

    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 p-6">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-soft sm:p-10">

          <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${
            isPending
              ? 'bg-amber-50 text-amber-600'
              : 'bg-emerald-50 text-emerald-600'
          }`}>
            {isPending
              ? <CreditCard size={32} />
              : <CheckCircle2 size={34} />
            }
          </div>

          <h1 className="mt-5 text-2xl font-bold">
            {isPending
              ? 'Complete your payment'
              : 'Registration confirmed!'
            }
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isPending
              ? 'Your registration has been received. Complete payment to confirm your booking.'
              : 'Your payment and registration have been successfully confirmed.'
            }
          </p>

          <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-sm">

            <div>
              <p className="text-slate-500">
                Registration number
              </p>

              <strong className="mt-1 block">
                {registrationNumber || 'Please check your registration details'}
              </strong>
            </div>

            {selectedTicket && (
              <div>
                <p className="text-slate-500">
                  Ticket
                </p>

                <strong className="mt-1 block">
                  {selectedTicket.name}
                </strong>
              </div>
            )}

            {selectedTicket && (
              <div>
                <p className="text-slate-500">
                  Amount
                </p>

                <strong className="mt-1 block">
                  ₹{Number(selectedTicket.price).toFixed(2)}
                </strong>
              </div>
            )}

            <div>
              <p className="text-slate-500">
                Registration status
              </p>

              <strong className={`mt-1 inline-block ${
                isPending ? 'text-amber-600' : 'text-emerald-600'
              }`}>
                {isPending ? 'Payment pending' : 'Confirmed'}
              </strong>
            </div>

          </div>

          {paymentError && (
            <div className="mt-5 text-left">
              <Alert>{paymentError}</Alert>
            </div>
          )}

          {isPending && (
            <div className="mt-6 space-y-3">

              {verificationPayload ? (
                <Button
                  type="button"
                  onClick={() => verifyPayment(verificationPayload)}
                  loading={paymentLoading}
                  disabled={paymentLoading}
                  className="w-full"
                >
                  <RefreshCw size={16} />
                  Retry payment verification
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={startPayment}
                  loading={paymentLoading}
                  disabled={paymentLoading}
                  className="w-full"
                >
                  <CreditCard size={17} />
                  {paymentLoading ? 'Processing...' : 'Pay now'}
                </Button>
              )}

              <p className="text-xs text-slate-400">
                Your registration will be confirmed only after successful payment verification.
              </p>

            </div>
          )}

          {!isPending && success.message && (
            <p className="mt-5 text-sm text-emerald-700">
              {success.message}
            </p>
          )}

        </div>
      </div>
    )
  }

  // --------------------------------------------------
  // PUBLIC EVENT PAGE
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-slate-50">

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
            <Sparkles size={18} />
          </div>

          <span className="font-bold">
            Evently Events
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">

        <section className="overflow-hidden rounded-3xl bg-slate-950 px-7 py-14 text-white sm:px-12">

          {event.banner_s3_key && import.meta.env.VITE_CLOUDFRONT_URL && (
            <img
              src={`${import.meta.env.VITE_CLOUDFRONT_URL.replace(/\/$/, '')}/${event.banner_s3_key}`}
              alt={`${event.name} banner`}
              className="mb-8 max-h-96 w-full rounded-2xl object-cover"
            />
          )}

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
                  updateParticipant('participant_name', e.target.value)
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
                  : selectedTicket && Number(selectedTicket.price) > 0
                    ? `Register & Pay ₹${selectedTicket.price}`
                    : 'Complete registration'
                }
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

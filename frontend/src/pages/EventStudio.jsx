
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  GripVertical,
  Globe
} from 'lucide-react'

import api, { getErrorMessage } from '../api/client'
import {
  Button,
  Field,
  SelectField,
  TextareaField,
  Alert,
  Spinner
} from '../components/UI'

const steps = [
  'Event details',
  'Landing page',
  'Registration form',
  'Tickets',
  'Review & publish'
]

const blankEvent = {
  name: '',
  description: '',
  category: '',
  start_time: '',
  end_time: '',
  venue: '',
  address: '',
  event_mode: 'offline',
  online_meeting_url: ''
}

const blankField = () => ({
  label: '',
  field_type: 'text',
  placeholder: '',
  is_required: false,
  display_order: 0,
  field_config: {},
  options: []
})

export default function EventStudio() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const isNew = !eventId

  const [step, setStep] = useState(
    () => location.state?.step ?? 0
  )

  const [event, setEvent] = useState(blankEvent)

  const [page, setPage] = useState({
    template: 'modern',
    theme_config: {
      primaryColor: '#4f46e5',
      backgroundColor: '#ffffff'
    },
    sections: [
      {
        section_type: 'hero',
        title: 'Welcome to our event',
        content: {
          description: 'Join us for an unforgettable experience.'
        },
        display_order: 0,
        is_visible: true
      },
      {
        section_type: 'about',
        title: 'About the event',
        content: {
          body: ''
        },
        display_order: 1,
        is_visible: true
      }
    ]
  })

  const [form, setForm] = useState({
    title: 'Registration Form',
    description: '',
    is_active: true,
    fields: [
      blankField(),
      {
        ...blankField(),
        label: 'Email address',
        field_type: 'email',
        is_required: true,
        display_order: 1
      }
    ]
  })

  const [tickets, setTickets] = useState([
    {
      name: 'General Admission',
      description: '',
      price: 0,
      capacity: 100,
      registration_start: null,
      registration_end: null,
      is_active: true
    }
  ])

  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [bannerFile, setBannerFile] = useState(null)
  const [bannerUrl, setBannerUrl] = useState('')
  const [bannerUploading, setBannerUploading] = useState(false)

  // Load existing event configuration
  useEffect(() => {
    if (isNew) return

    let active = true

    Promise.all([
      api.get(`/events/${eventId}`),
      api.get(`/events/${eventId}/page`),
      api.get(`/events/${eventId}/form`),
      api.get(`/events/${eventId}/tickets`)
    ])
      .then(([a, b, c, d]) => {
        if (!active) return

        const eventData = a.data.event || a.data

        setEvent({
          ...blankEvent,
          ...eventData,
          start_time: eventData.start_time?.slice(0, 16) || '',
          end_time: eventData.end_time?.slice(0, 16) || ''
        })
        setBannerUrl(eventData.banner_url || '')

        setPage(b.data.page || b.data)
        setForm(c.data.form || c.data)
        setTickets(d.data.categories || d.data.tickets || [])
      })
      .catch(e => {
        setError(
          `Could not load event configuration: ${getErrorMessage(e)}`
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [eventId, isNew])

  // Save event details and create the event if it is new
  const saveDetails = async () => {
    if (!event.start_time || !event.end_time) {
      throw new Error('Please select both event start and end dates.')
    }

    const startDate = new Date(event.start_time)
    const endDate = new Date(event.end_time)

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      throw new Error('Please enter valid event dates.')
    }

    if (endDate <= startDate) {
      throw new Error('End date must be after the start date.')
    }

    const payload = {
      ...event,
      start_time: startDate.toISOString(),
      end_time: endDate.toISOString()
    }

    if (isNew) {
      const { data } = await api.post('/events', payload)
      const created = data.event || data;
const newEventId = created.id || created.event_id;

if (!newEventId) {
  throw new Error('Create-event response did not include an event ID.');
}

setStep(1);

navigate(`/app/events/${newEventId}/studio`, {
  replace: true,
  state: { step: 1 }
});

return newEventId;
    }

    await api.patch(`/events/${eventId}`, payload)

    return eventId
  }

  // Upload an event banner directly to private S3 using a presigned URL.
  const uploadBanner = async () => {
    if (!eventId) {
      throw new Error('Save the event details before uploading a banner.')
    }

    if (!bannerFile) {
      throw new Error('Please choose an image first.')
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(bannerFile.type)) {
      setError('Choose a JPEG, PNG or WebP image.')
      return
    }

    if (bannerFile.size <= 0 || bannerFile.size > 5 * 1024 * 1024) {
      setError('The banner image must be between 1 byte and 5 MB.')
      return
    }

    setBannerUploading(true)
    setError('')
    setNotice('')

    try {
      const { data: uploadData } = await api.post(
        `/events/${eventId}/banner/upload-url`,
        {
          content_type: bannerFile.type,
          file_size: bannerFile.size
        }
      )

      if (!uploadData?.upload_url || !uploadData?.s3_key) {
        throw new Error('The server did not return a valid S3 upload URL.')
      }

      // Do not use the authenticated API client for S3: the user's JWT
      // must not be forwarded to the presigned S3 URL.
      const s3Response = await fetch(uploadData.upload_url, {
        method: 'PUT',
        headers: { 'Content-Type': bannerFile.type },
        body: bannerFile
      })

      if (!s3Response.ok) {
        throw new Error(`S3 upload failed with status ${s3Response.status}.`)
      }

      const { data: confirmData } = await api.post(
        `/events/${eventId}/banner/confirm`,
        { s3_key: uploadData.s3_key }
      )

      if (!confirmData?.success || !confirmData?.banner_url) {
        throw new Error('The image uploaded, but the event banner could not be confirmed.')
      }

      setBannerUrl(confirmData.banner_url)
      setEvent(current => ({
        ...current,
        banner_s3_key: confirmData.s3_key
      }))
      setBannerFile(null)

      const fileInput = document.getElementById('event-banner-file')
      if (fileInput) fileInput.value = ''

      setNotice('Event banner uploaded successfully.')
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setBannerUploading(false)
    }
  }

  // Save landing page
  const savePage = () =>
    api.put(`/events/${eventId}/page`, page)

  // Save registration form
  const saveForm = () => {
  if (!form.title?.trim()) {
    throw new Error('Please enter a registration form title.')
  }

  if (!Array.isArray(form.fields)) {
    throw new Error('Registration fields must be a list.')
  }

  const invalidField = form.fields.find(
    field => !field.label?.trim() || !field.field_type
  )

  if (invalidField) {
    throw new Error('Every registration field needs a label and field type.')
  }

  const payload = {
    title: form.title.trim(),
    description: form.description || '',
    is_active: form.is_active ?? true,
    fields: form.fields.map((field, index) => ({
      ...field,
      label: field.label.trim(),
      display_order: index,
      options: (field.options || []).map((option, optionIndex) => ({
        option_label: typeof option === 'string'
          ? option
          : option.option_label,
        display_order: optionIndex
      }))
    }))
  }

  return api.put(`/events/${eventId}/form`, payload)
}

  // Save tickets
  const saveTickets = () =>
    api.put(`/events/${eventId}/tickets`, {
      categories: tickets
    })

  // Next step
  const next = async () => {
    setError('')
    setNotice('')
    setSaving(true)

    try {
      if (step === 0) {
        await saveDetails()

        if (isNew) return
      } else if (step === 1) {
        await savePage()
      } else if (step === 2) {
        await saveForm()
      } else if (step === 3) {
        await saveTickets()
      }

      setNotice('Changes saved successfully.')

      setStep(s => Math.min(4, s + 1))
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  // Publish event
  const publish = async () => {
    setSaving(true)
    setError('')
    setNotice('')

    try {
      await api.post(`/events/${eventId}/publish`)

      setNotice('Your event is now published.')

      navigate('/app/events')
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  // Update page section
  const updateSection = (i, key, value) => {
    setPage(p => ({
      ...p,
      sections: p.sections.map((s, j) =>
        j === i ? { ...s, [key]: value } : s
      )
    }))
  }

  // Update registration field
  const updateField = (i, key, value) => {
    setForm(f => ({
      ...f,
      fields: f.fields.map((x, j) =>
        j === i ? { ...x, [key]: value } : x
      )
    }))
  }

  // Update ticket
  const updateTicket = (i, key, value) => {
    setTickets(t =>
      t.map((x, j) =>
        j === i ? { ...x, [key]: value } : x
      )
    )
  }

  if (loading) {
    return <Spinner text="Loading event studio..." />
  }

  return (
    <div>
      <Link
        to="/app/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft size={16} />
        Back to events
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-brand-600">
            EVENT STUDIO
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            {isNew ? 'Create an event' : event.name || 'Edit event'}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Build your event experience, one step at a time.
          </p>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          Step {step + 1} of 5
        </span>
      </div>

      {/* Progress indicator */}
      <div className="mt-7 grid grid-cols-5 gap-2">
        {steps.map((s, i) => (
          <button
            key={s}
            onClick={() => {
              if (i < step) setStep(i)
            }}
            className="text-left"
            disabled={i > step}
          >
            <div
              className={`h-1.5 rounded-full ${
                i <= step ? 'bg-brand-600' : 'bg-slate-200'
              }`}
            />

            <span
              className={`mt-2 hidden text-xs font-medium sm:block ${
                i === step ? 'text-brand-700' : 'text-slate-400'
              }`}
            >
              {s}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        {error && (
          <div className="mb-5">
            <Alert>{error}</Alert>
          </div>
        )}

        {notice && (
          <div className="mb-5">
            <Alert type="success">{notice}</Alert>
          </div>
        )}

        {/* STEP 1: EVENT DETAILS */}
        {step === 0 && (
          <section>
            <h2 className="text-xl font-bold">Event details</h2>

            <p className="mt-1 text-sm text-slate-500">
              Start with the essential information.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field
                label="Event name"
                required
                value={event.name}
                onChange={e =>
                  setEvent({ ...event, name: e.target.value })
                }
                placeholder="Annual Technology Summit"
              />

              <Field
                label="Category"
                value={event.category || ''}
                onChange={e =>
                  setEvent({ ...event, category: e.target.value })
                }
                placeholder="Technology"
              />

              <Field
                label="Start date & time"
                type="datetime-local"
                required
                value={event.start_time}
                onChange={e =>
                  setEvent({ ...event, start_time: e.target.value })
                }
              />

              <Field
                label="End date & time"
                type="datetime-local"
                required
                value={event.end_time}
                onChange={e =>
                  setEvent({ ...event, end_time: e.target.value })
                }
              />

              <SelectField
                label="Event mode"
                value={event.event_mode}
                onChange={e =>
                  setEvent({ ...event, event_mode: e.target.value })
                }
              >
                <option value="offline">Offline</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </SelectField>

              <Field
                label="Venue"
                value={event.venue || ''}
                onChange={e =>
                  setEvent({ ...event, venue: e.target.value })
                }
                placeholder="Convention Centre"
              />

              <Field
                label="Address"
                value={event.address || ''}
                onChange={e =>
                  setEvent({ ...event, address: e.target.value })
                }
                placeholder="City, Country"
                className="sm:col-span-2"
              />

              {event.event_mode !== 'offline' && (
                <Field
                  label="Online meeting URL"
                  value={event.online_meeting_url || ''}
                  onChange={e =>
                    setEvent({
                      ...event,
                      online_meeting_url: e.target.value
                    })
                  }
                  placeholder="https://..."
                  className="sm:col-span-2"
                />
              )}

              <TextareaField
                label="Description"
                value={event.description || ''}
                onChange={e =>
                  setEvent({ ...event, description: e.target.value })
                }
                placeholder="Tell attendees what this event is about..."
                className="sm:col-span-2"
              />

              <div className="sm:col-span-2 rounded-xl border border-slate-200 p-4">
                <h3 className="font-semibold text-slate-900">Event banner</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Upload a JPEG, PNG or WebP image (maximum 5 MB).
                  Save the event first before uploading its banner.
                </p>

                {bannerUrl && (
                  <img
                    src={bannerUrl}
                    alt="Event banner preview"
                    className="mt-4 max-h-64 w-full rounded-lg object-cover"
                  />
                )}

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    id="event-banner-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isNew || bannerUploading || saving}
                    onChange={e => setBannerFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:font-medium file:text-slate-700 hover:file:bg-slate-200 disabled:opacity-50"
                  />
                  <Button
                    type="button"
                    onClick={uploadBanner}
                    disabled={isNew || !bannerFile || bannerUploading || saving}
                    loading={bannerUploading}
                  >
                    Upload banner
                  </Button>
                </div>

                {isNew && (
                  <p className="mt-2 text-xs text-amber-700">
                    Complete the event details and click Next first. You can
                    upload the banner after the event has been created.
                  </p>
                )}
                {bannerFile && (
                  <p className="mt-2 text-xs text-slate-500">
                    Selected: {bannerFile.name}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* STEP 2: LANDING PAGE */}
        {step === 1 && (
          <section>
            <h2 className="text-xl font-bold">
              Landing page builder
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose a look and configure the sections shown to participants.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <SelectField
                label="Template"
                value={page.template || 'modern'}
                onChange={e =>
                  setPage({ ...page, template: e.target.value })
                }
              >
                <option value="modern">Modern</option>
                <option value="default">Default</option>
                <option value="minimal">Minimal</option>
              </SelectField>

              <Field
                label="Primary color"
                type="color"
                value={page.theme_config?.primaryColor || '#4f46e5'}
                onChange={e =>
                  setPage({
                    ...page,
                    theme_config: {
                      ...page.theme_config,
                      primaryColor: e.target.value
                    }
                  })
                }
              />
            </div>

            <div className="mt-7 flex items-center justify-between">
              <h3 className="font-semibold">Page sections</h3>

              <Button
                variant="secondary"
                onClick={() =>
                  setPage(p => ({
                    ...p,
                    sections: [
                      ...p.sections,
                      {
                        section_type: 'custom',
                        title: 'New section',
                        content: { body: '' },
                        display_order: p.sections.length,
                        is_visible: true
                      }
                    ]
                  }))
                }
              >
                <Plus size={15} />
                Add section
              </Button>
            </div>

            <div className="mt-3 space-y-3">
              {(page.sections || []).map((s, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center gap-2">
                    <GripVertical
                      size={17}
                      className="text-slate-400"
                    />

                    <div className="flex-1">
                      <Field
                        label="Section title"
                        value={s.title || ''}
                        onChange={e =>
                          updateSection(i, 'title', e.target.value)
                        }
                      />
                    </div>

                    <label className="flex items-center gap-2 pt-5 text-xs text-slate-500">
                      <input
                        type="checkbox"
                        checked={s.is_visible !== false}
                        onChange={e =>
                          updateSection(i, 'is_visible', e.target.checked)
                        }
                      />
                      Visible
                    </label>

                    <button
                      className="mt-5 p-2 text-rose-500"
                      onClick={() =>
                        setPage(p => ({
                          ...p,
                          sections: p.sections.filter(
                            (_, j) => j !== i
                          )
                        }))
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <TextareaField
                    label="Section content"
                    value={s.content?.body || s.content?.description || ''}
                    onChange={e =>
                      updateSection(i, 'content', {
                        ...s.content,
                        body: e.target.value
                      })
                    }
                    className="mt-3"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 3: REGISTRATION FORM */}
        {step === 2 && (
          <section>
            <h2 className="text-xl font-bold">
              Registration form
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Collect the information you need from attendees.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field
                label="Form title"
                value={form.title || ''}
                onChange={e =>
                  setForm({ ...form, title: e.target.value })
                }
              />

              <Field
                label="Form description"
                value={form.description || ''}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div className="mt-7 flex items-center justify-between">
              <h3 className="font-semibold">Form fields</h3>

              <Button
                variant="secondary"
                onClick={() =>
                  setForm(f => ({
                    ...f,
                    fields: [...f.fields, blankField()]
                  }))
                }
              >
                <Plus size={15} />
                Add field
              </Button>
            </div>

            <div className="mt-3 space-y-3">
              {(form.fields || []).map((f, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="grid flex-1 gap-3 sm:grid-cols-2">
                      <Field
                        label="Field label"
                        value={f.label}
                        onChange={e =>
                          updateField(i, 'label', e.target.value)
                        }
                        placeholder="Full name"
                      />

                      <SelectField
                        label="Field type"
                        value={f.field_type}
                        onChange={e =>
                          updateField(i, 'field_type', e.target.value)
                        }
                      >
                        {[
                          'text',
                          'email',
                          'number',
                          'phone',
                        ].map(t => (
                          <option key={t}>{t}</option>
                        ))}
                      </SelectField>

                      <Field
                        label="Placeholder"
                        value={f.placeholder || ''}
                        onChange={e =>
                          updateField(i, 'placeholder', e.target.value)
                        }
                      />

                      <label className="flex items-center gap-2 self-end pb-3 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={Boolean(f.is_required)}
                          onChange={e =>
                            updateField(i, 'is_required', e.target.checked)
                          }
                        />
                        Required
                      </label>
                    </div>

                    <button
                      className="mt-7 p-2 text-rose-500"
                      onClick={() =>
                        setForm(fm => ({
                          ...fm,
                          fields: fm.fields.filter(
                            (_, j) => j !== i
                          )
                        }))
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {['dropdown', 'radio'].includes(f.field_type) && (
                    <Field
                      label="Options (comma separated)"
                      value={(f.options || [])
                        .map(o =>
                          typeof o === 'string' ? o : o.option_label
                        )
                        .join(', ')}
                      onChange={e =>
                        updateField(
                          i,
                          'options',
                          e.target.value
                            .split(',')
                            .map(x => x.trim())
                            .filter(Boolean)
                        )
                      }
                      placeholder="Student, Professional, Other"
                      className="mt-3"
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 4: TICKETS */}
        {step === 3 && (
          <section>
            <h2 className="text-xl font-bold">
              Ticket categories
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Set ticket prices and available capacity.
            </p>

            <div className="mt-6 flex justify-end">
              <Button
                variant="secondary"
                onClick={() =>
                  setTickets(t => [
                    ...t,
                    {
                      name: '',
                      description: '',
                      price: 0,
                      capacity: 50,
                      registration_start: null,
                      registration_end: null,
                      is_active: true
                    }
                  ])
                }
              >
                <Plus size={15} />
                Add ticket
              </Button>
            </div>

            <div className="mt-3 space-y-4">
              {tickets.map((t, i) => (
                <div
                  key={t.id || i}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      Ticket {i + 1}
                    </p>

                    <button
                      className="p-2 text-rose-500"
                      onClick={() =>
                        setTickets(x =>
                          x.filter((_, j) => j !== i)
                        )
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Name"
                      required
                      value={t.name}
                      onChange={e =>
                        updateTicket(i, 'name', e.target.value)
                      }
                      placeholder="General Admission"
                    />

                    <Field
                      label="Price"
                      type="number"
                      min="0"
                      value={t.price}
                      onChange={e =>
                        updateTicket(i, 'price', Number(e.target.value))
                      }
                    />

                    <Field
                      label="Capacity"
                      type="number"
                      min="1"
                      value={t.capacity}
                      onChange={e =>
                        updateTicket(i, 'capacity', Number(e.target.value))
                      }
                    />

                    <label className="flex items-center gap-2 self-end pb-3 text-sm text-slate-600">
                      <input
                        type="checkbox"
                        checked={t.is_active !== false}
                        onChange={e =>
                          updateTicket(i, 'is_active', e.target.checked)
                        }
                      />
                      Active
                    </label>

                    <TextareaField
                      label="Description"
                      value={t.description || ''}
                      onChange={e =>
                        updateTicket(i, 'description', e.target.value)
                      }
                      className="sm:col-span-2"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 5: REVIEW & PUBLISH */}
        {step === 4 && (
          <section>
            <h2 className="text-xl font-bold">
              Review & publish
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Check your event details before making it public.
            </p>

            <div className="mt-6 rounded-2xl bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                {event.category || 'Event'}
              </p>

              <h3 className="mt-2 text-2xl font-bold">
                {event.name}
              </h3>

              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                {event.description}
              </p>

              <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                <p>
                  Start: {event.start_time
                    ? new Date(event.start_time).toLocaleString()
                    : 'Not set'}
                </p>

                <p>
                  End: {event.end_time
                    ? new Date(event.end_time).toLocaleString()
                    : 'Not set'}
                </p>

                <p>Venue: {event.venue || 'Not set'}</p>
                <p>Mode: {event.event_mode}</p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">
                  Page sections
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {page.sections?.length || 0}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">
                  Form fields
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {form.fields?.length || 0}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">
                  Ticket types
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {tickets.length}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Publishing makes this event available on its public event page.
              Ensure all ticket and registration details are correct.
            </div>
          </section>
        )}

        {/* BOTTOM NAVIGATION */}
        <div className="mt-9 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row">
          <Button
            variant="secondary"
            disabled={step === 0 || saving}
            onClick={() => {
              setError('')
              setNotice('')
              setStep(s => Math.max(0, s - 1))
            }}
          >
            Back
          </Button>

          {step < 4 ? (
            <Button
              loading={saving}
              disabled={saving}
              onClick={next}
            >
              {step === 3
                ? 'Save tickets & review'
                : 'Next'}
              <ArrowRight size={16} />
            </Button>
          ) : (
            <Button
              loading={saving}
              disabled={saving}
              onClick={publish}
            >
              <Globe size={16} />
              Publish event
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

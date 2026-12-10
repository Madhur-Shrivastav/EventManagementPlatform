import { useCallback, useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'
import { withoutDeleted } from './events'

export function useEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/events')
      setEvents(withoutDeleted(response.data.events))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { reload() }, [reload])

  return { events, setEvents, loading, error, setError, reload }
}

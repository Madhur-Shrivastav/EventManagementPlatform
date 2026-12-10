
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'

import Layout from './components/Layout'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Events from './pages/Events'
import EventStudio from './pages/EventStudio'
import Attendees from './pages/Attendees'
import PublicEvent from './pages/PublicEvent'

function Protected() {
  const { isAuthenticated } = useAuth()

  return isAuthenticated
    ? <Layout />
    : <Navigate to="/auth" replace />
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/app" replace />}
      />

      <Route
        path="/auth"
        element={<Auth />}
      />

      {/* Public participant event page */}
      <Route
        path="/events/:slug"
        element={<PublicEvent />}
      />

      {/* Protected organizer routes */}
      <Route path="/app" element={<Protected />}>
        <Route index element={<Dashboard />} />
        <Route path="events" element={<Events />} />
        <Route path="events/new" element={<EventStudio />} />
        <Route path="events/:eventId/studio" element={<EventStudio />} />
        <Route path="attendees" element={<Attendees />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/app" replace />}
      />
    </Routes>
  )
}

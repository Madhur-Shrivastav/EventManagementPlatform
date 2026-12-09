import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Events from "./pages/Events";
import EventStudio from "./pages/EventStudio";
import Attendees from "./pages/Attendees";
import PublicEvent from "./pages/PublicEvent";
import Placeholder from "./pages/Placeholder";
import { Login, Signup } from "./pages/Auth";

function ProtectedLayout() {
  return localStorage.getItem("demo_session") === "true" ? <Layout/> : <Navigate to="/login" replace/>;
}

export default function App() {
  return <Routes>
    <Route path="/login" element={<Login/>}/>
    <Route path="/signup" element={<Signup/>}/>
    <Route path="/event/:slug" element={<PublicEvent/>}/>
    <Route element={<ProtectedLayout/>}>
      <Route path="/" element={<Dashboard/>}/>
      <Route path="/events" element={<Events/>}/>
      <Route path="/events/new" element={<EventStudio/>}/>
      <Route path="/events/:id" element={<EventStudio/>}/>
      <Route path="/attendees" element={<Attendees/>}/>
      <Route path="/analytics" element={<Placeholder title="Analytics"/>}/>
      <Route path="/settings" element={<Placeholder title="Workspace settings"/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/login" replace/>}/>
  </Routes>;
}

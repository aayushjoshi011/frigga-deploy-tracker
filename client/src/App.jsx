import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import Layout from './components/Layout'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import ServiceDetail from './pages/ServiceDetail'
import Services from './pages/Services'

// Pages inside this wrapper need a logged-in user, otherwise go to /login.
// INTERVIEW: "How do protected routes work?" -> redirect to /login when there is no user. They may ask for an admin-only route or to remember the page the user wanted.
function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="muted center">Loading…</p>
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route element={<Protected><Layout /></Protected>}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:id" element={<ServiceDetail />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

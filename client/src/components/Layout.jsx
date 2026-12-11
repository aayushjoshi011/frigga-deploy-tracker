import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const prev = useRef(location)    // the page we were on before the latest change
  const popped = useRef(false)     // true when Back/Forward was just pressed

  // "Back trap": while logged in, Back/Forward keep you on the page you are on.
  // Each time a page settles we push a duplicate history entry on top of it, so Back
  // only ever lands on a copy of the same page. If it lands somewhere else we send you back.
  // The effects are cleaned up when this component unmounts (i.e. on logout).
  useEffect(() => {
    const markPop = () => { popped.current = true }
    window.addEventListener('popstate', markPop)
    return () => window.removeEventListener('popstate', markPop)
  }, [])

  useEffect(() => {
    if (popped.current) {
      popped.current = false
      const same = location.pathname === prev.current.pathname && location.search === prev.current.search
      if (!same) {
        navigate(prev.current)   // landed on a different page: go back to where we were
        return
      }
    } else {
      prev.current = location
    }
    // Push a duplicate of the current page so the next Back press lands on it, not on an older page.
    window.history.pushState(window.history.state, '', window.location.href)
  }, [location, navigate])

  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">Deploy Tracker</Link>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/services">Services</NavLink>
        </nav>
        <div className="nav-right">
          <span>{user?.name}</span>
          <button className="btn-link" onClick={() => { logout(); navigate('/login', { replace: true }) }}>
            Log out
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  )
}

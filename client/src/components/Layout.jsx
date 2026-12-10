import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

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
          <button className="btn-link" onClick={() => { logout(); navigate('/login') }}>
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

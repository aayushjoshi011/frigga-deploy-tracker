import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import StatusBadge from '../components/StatusBadge'

const empty = { name: '', environment: 'production', repoUrl: '', healthUrl: '' }

export default function Services() {
  const [services, setServices] = useState(null)
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [envFilter, setEnvFilter] = useState('all')

  // INTERVIEW: likely change -> add a search box or a filter dropdown (filter the services array in the browser, or send ?environment= to the API).
  const load = () => api('/services').then(setServices).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // Filtering happens in the browser: `services` is already loaded, so changing
  // the dropdown just re-filters this array. No API call is made.
  const shown = services && (envFilter === 'all' ? services : services.filter((s) => s.environment === envFilter))

  async function add(e) {
    e.preventDefault()
    setError('')
    try {
      await api('/services', { method: 'POST', body: form })
      setForm(empty)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <h1>Services</h1>
      {error && <div className="error">{error}</div>}

      <form className="card form-row" onSubmit={add}>
        <input name="name" placeholder="Service name" value={form.name} onChange={update} required />
        <select name="environment" value={form.environment} onChange={update}>
          <option>development</option>
          <option>staging</option>
          <option>production</option>
        </select>
        <input name="repoUrl" placeholder="Repo URL (optional)" value={form.repoUrl} onChange={update} />
        <input name="healthUrl" placeholder="Health URL (optional)" value={form.healthUrl} onChange={update} />
        <button className="btn">Add service</button>
      </form>

      {/* Spinner while the list is loading (services is null until the first response) */}
      {!services ? (
        <div className="loading"><span className="spinner" /> Loading services…</div>
      ) : services.length === 0 ? (
        // Empty state: the arrow points up at the add form above
        <div className="empty-state">
          <div className="empty-arrow">↑</div>
          <h3>No services yet</h3>
          <p className="muted">Add your first service with the form above to start tracking it.</p>
        </div>
      ) : (
        <>
          <label className="filter-row">Environment
            <select value={envFilter} onChange={(e) => setEnvFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="development">development</option>
              <option value="staging">staging</option>
              <option value="production">production</option>
            </select>
          </label>

          {shown.length === 0 ? (
            <p className="muted">No services match this filter.</p>
          ) : (
            <div className="grid cards">
              {shown.map((s) => (
                <Link key={s._id} to={`/services/${s._id}`} className={`card service-card status-${s.status}`}>
                  <h3>{s.name}</h3>
                  <p className="muted">{s.environment}</p>
                  <StatusBadge value={s.status} />
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </>
  )
}

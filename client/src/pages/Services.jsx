import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import StatusBadge from '../components/StatusBadge'

const empty = { name: '', environment: 'production', repoUrl: '', healthUrl: '' }

export default function Services() {
  const [services, setServices] = useState(null)
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')

  // INTERVIEW: likely change -> add a search box or a filter dropdown (filter the services array in the browser, or send ?environment= to the API).
  const load = () => api('/services').then(setServices).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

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

      {!services ? <p className="muted">Loading…</p> : services.length === 0 ? (
        <p className="muted">No services yet. Add your first one above.</p>
      ) : (
        <div className="grid cards">
          {services.map((s) => (
            <Link key={s._id} to={`/services/${s._id}`} className="card service-card">
              <h3>{s.name}</h3>
              <p className="muted">{s.environment}</p>
              <StatusBadge value={s.status} />
            </Link>
          ))}
        </div>
      )}
    </>
  )
}

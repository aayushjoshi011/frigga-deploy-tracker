import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import StatusBadge from '../components/StatusBadge'
import ConfirmModal from '../components/ConfirmModal'

export default function ServiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [service, setService] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false) // is the delete dialog showing?
  const [deployments, setDeployments] = useState([])
  const [incidents, setIncidents] = useState([])
  const [error, setError] = useState('')
  const [dep, setDep] = useState({ version: '', status: 'success', notes: '' })
  const [inc, setInc] = useState({ title: '', description: '', severity: 'medium' })

  // Bumping `tick` makes the effect below fetch everything again.
  // INTERVIEW: "Why useEffect with [id, tick]?" -> re-fetch when the route id changes or after an action. They may ask for loading spinners, optimistic updates, or a confirm before resolving an incident.
  const [tick, setTick] = useState(0)
  const load = () => setTick((t) => t + 1)

  useEffect(() => {
    Promise.all([
      api(`/services/${id}`),
      api(`/services/${id}/deployments`),
      api(`/services/${id}/incidents`),
    ])
      .then(([s, d, i]) => { setService(s); setDeployments(d); setIncidents(i) })
      .catch((err) => setError(err.message))
  }, [id, tick])

  // Run an API call, then refresh the page data; show any error.
  async function run(fn) {
    setError('')
    try { await fn(); load() } catch (err) { setError(err.message) }
  }

  const addDeployment = (e) => {
    e.preventDefault()
    run(async () => {
      await api(`/services/${id}/deployments`, { method: 'POST', body: dep })
      setDep({ version: '', status: 'success', notes: '' })
    })
  }
  const addIncident = (e) => {
    e.preventDefault()
    run(async () => {
      await api(`/services/${id}/incidents`, { method: 'POST', body: inc })
      setInc({ title: '', description: '', severity: 'medium' })
    })
  }
  const setStatus = (status) => run(() => api(`/services/${id}`, { method: 'PUT', body: { status } }))
  const resolve = (incidentId) => run(() => api(`/incidents/${incidentId}/resolve`, { method: 'PATCH' }))

  // Runs only when the user clicks Delete in the modal.
  async function remove() {
    setConfirmOpen(false)
    try {
      await api(`/services/${id}`, { method: 'DELETE' })
      navigate('/services')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!service) return error ? <div className="error">{error}</div> : <p className="muted">Loading…</p>

  return (
    <>
      <div className="title-row">
        <div>
          <h1>{service.name}</h1>
          <p className="muted">{service.environment}</p>
        </div>
        <div className="title-actions">
          <select value={service.status} onChange={(e) => setStatus(e.target.value)}>
            <option>healthy</option>
            <option>degraded</option>
            <option>down</option>
          </select>
          <button className="btn danger" onClick={() => setConfirmOpen(true)}>Delete</button>
        </div>
      </div>
      {error && <div className="error">{error}</div>}

      <div className="grid two">
        <section className="card">
          <h2>Deployments</h2>
          <form className="stack" onSubmit={addDeployment}>
            <input placeholder="Version e.g. 1.4.2" value={dep.version}
              onChange={(e) => setDep({ ...dep, version: e.target.value })} required />
            <select value={dep.status} onChange={(e) => setDep({ ...dep, status: e.target.value })}>
              <option value="success">success</option>
              <option value="failed">failed</option>
              <option value="rolled_back">rolled_back</option>
            </select>
            <input placeholder="Notes (optional)" value={dep.notes}
              onChange={(e) => setDep({ ...dep, notes: e.target.value })} />
            <button className="btn">Log deployment</button>
          </form>
          <ul className="list">
            {deployments.length === 0 && <li className="muted">No deployments yet.</li>}
            {deployments.map((d) => (
              <li key={d._id}>
                v{d.version} <StatusBadge value={d.status} />
                <span className="muted"> {new Date(d.deployedAt).toLocaleString()}</span>
                {d.notes && <div className="muted">{d.notes}</div>}
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Incidents</h2>
          <form className="stack" onSubmit={addIncident}>
            <input placeholder="Title" value={inc.title}
              onChange={(e) => setInc({ ...inc, title: e.target.value })} required />
            <input placeholder="Description (optional)" value={inc.description}
              onChange={(e) => setInc({ ...inc, description: e.target.value })} />
            <select value={inc.severity} onChange={(e) => setInc({ ...inc, severity: e.target.value })}>
              <option>low</option>
              <option>medium</option>
              <option>high</option>
              <option>critical</option>
            </select>
            <button className="btn">Open incident</button>
          </form>
          <ul className="list">
            {incidents.length === 0 && <li className="muted">No incidents.</li>}
            {incidents.map((i) => (
              <li key={i._id}>
                <StatusBadge value={i.severity} /> {i.title}{' '}
                {i.status === 'open'
                  ? <button className="btn-link" onClick={() => resolve(i._id)}>Resolve</button>
                  : <span className="muted">resolved</span>}
                {i.description && <div className="muted">{i.description}</div>}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {confirmOpen && (
        <ConfirmModal
          title={`Delete ${service.name}?`}
          message="Its deployments and incidents will also be deleted. This cannot be undone."
          confirmLabel="Delete"
          onConfirm={remove}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </>
  )
}

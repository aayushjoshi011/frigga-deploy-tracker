import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/dashboard/summary').then(setData).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="error">{error}</div>
  if (!data) return <p className="muted">Loading…</p>

  const { statusCounts, deployStats } = data
  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid stats">
        <Stat label="Services" value={data.totalServices} />
        <Stat label="Healthy" value={statusCounts.healthy} tone="healthy" />
        <Stat label="Degraded" value={statusCounts.degraded} tone="degraded" />
        <Stat label="Down" value={statusCounts.down} tone="down" />
        <Stat label="Open incidents" value={data.openIncidentCount} tone={data.openIncidentCount ? 'down' : ''} />
      </div>

      <div className="grid two">
        <section className="card">
          <h2>Deployments</h2>
          <p>
            <StatusBadge value="success" /> {deployStats.success}{' '}
            <StatusBadge value="failed" /> {deployStats.failed}{' '}
            <StatusBadge value="rolled_back" /> {deployStats.rolled_back}
          </p>
          <h3>Recent</h3>
          {data.recentDeployments.length === 0 && <p className="muted">No deployments yet.</p>}
          <ul className="list">
            {data.recentDeployments.map((d) => (
              <li key={d._id}>
                <Link to={`/services/${d.service?._id}`}>{d.service?.name}</Link> · v{d.version}{' '}
                <StatusBadge value={d.status} />
                <span className="muted"> {new Date(d.deployedAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Open incidents</h2>
          {data.openIncidents.length === 0 && <p className="muted">All clear.</p>}
          <ul className="list">
            {data.openIncidents.map((i) => (
              <li key={i._id}>
                <StatusBadge value={i.severity} /> {i.title}{' '}
                <span className="muted">({i.service?.name})</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

function Stat({ label, value, tone = '' }) {
  return (
    <div className={`card stat ${tone}`}>
      <div className="stat-value">{value}</div>
      <div className="muted">{label}</div>
    </div>
  )
}

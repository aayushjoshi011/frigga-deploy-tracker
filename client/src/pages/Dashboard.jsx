import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import StatusBadge from '../components/StatusBadge'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/dashboard/summary').then(setData).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="error">{error}</div>
  if (!data) return <p className="muted">Loading…</p>

  const { statusCounts, deployStats } = data
  const totalDeploys = deployStats.success + deployStats.failed + deployStats.rolled_back
  // Success rate = successful deploys / all deploys (0 when there are none yet)
  const successRate = totalDeploys ? Math.round((deployStats.success / totalDeploys) * 100) : 0
  const pct = (n) => (totalDeploys ? (n / totalDeploys) * 100 : 0)

  return (
    <>
      <div className="hero">
        <div>
          <h1>{greeting()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="muted">Here's what's happening across your services.</p>
        </div>
        <Link to="/services" className="btn">+ Add service</Link>
      </div>

      <div className="grid stats">
        <Stat label="Services" value={data.totalServices} tone="blue" />
        <Stat label="Healthy" value={statusCounts.healthy} tone="green" />
        <Stat label="Degraded" value={statusCounts.degraded} tone="yellow" />
        <Stat label="Down" value={statusCounts.down} tone="red" />
        <Stat label="Open incidents" value={data.openIncidentCount} tone={data.openIncidentCount ? 'red' : 'green'} />
      </div>

      <section className="card">
        <div className="section-head">
          <h2>Deployment health</h2>
          <span className="rate">{successRate}% success rate</span>
        </div>
        {totalDeploys === 0 ? (
          <p className="muted">No deployments logged yet.</p>
        ) : (
          <>
            <div className="bar">
              <span className="seg seg-green" style={{ width: `${pct(deployStats.success)}%` }} />
              <span className="seg seg-yellow" style={{ width: `${pct(deployStats.rolled_back)}%` }} />
              <span className="seg seg-red" style={{ width: `${pct(deployStats.failed)}%` }} />
            </div>
            <p className="legend">
              <StatusBadge value="success" /> {deployStats.success}
              <StatusBadge value="rolled_back" /> {deployStats.rolled_back}
              <StatusBadge value="failed" /> {deployStats.failed}
            </p>
          </>
        )}
      </section>

      <div className="grid two">
        <section className="card">
          <h2>Recent deployments</h2>
          {data.recentDeployments.length === 0 && <p className="muted">Nothing yet.</p>}
          <ul className="list">
            {data.recentDeployments.map((d) => (
              <li key={d._id} className="row">
                <div>
                  <Link to={`/services/${d.service?._id}`}><strong>{d.service?.name}</strong></Link>
                  <div className="muted">v{d.version} · {new Date(d.deployedAt).toLocaleString()}</div>
                </div>
                <StatusBadge value={d.status} />
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Open incidents</h2>
          {data.openIncidents.length === 0 && <p className="muted">All clear. 🎉</p>}
          <ul className="list">
            {data.openIncidents.map((i) => (
              <li key={i._id} className="row">
                <div>
                  <strong>{i.title}</strong>
                  <div className="muted">{i.service?.name}</div>
                </div>
                <StatusBadge value={i.severity} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

function Stat({ label, value, tone }) {
  return (
    <div className={`card stat tone-${tone}`}>
      <div className="stat-value">{value}</div>
      <div className="muted">{label}</div>
    </div>
  )
}

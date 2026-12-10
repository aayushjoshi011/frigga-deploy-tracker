// One small badge used for service status, deployment status and incident severity.
export default function StatusBadge({ value }) {
  return <span className={`badge badge-${value}`}>{value.replace('_', ' ')}</span>
}

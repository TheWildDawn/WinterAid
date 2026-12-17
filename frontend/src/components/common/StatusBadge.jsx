
import { CircleHelp } from 'lucide-react';
import { STATUS_CONFIG } from '../../constants/status';

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status];

  const Icon = cfg?.icon || CircleHelp;

  return (
    <span
      role="status"
      aria-label={`Status: ${cfg?.label || 'Unknown'}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 10px',
        borderRadius: 'var(--radius-pill)',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: cfg?.bg || 'var(--bg-canvas)',
        color: cfg?.color || 'var(--text-secondary)',
        whiteSpace: 'nowrap',
      }}
    >
      <Icon size={13} aria-hidden="true" />
      {cfg?.label || 'Unknown'}
    </span>
  );
}

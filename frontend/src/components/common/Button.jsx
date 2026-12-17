export default function Button({ children, variant = 'primary', ...props }) {
  const styles = {
    primary: { background: 'var(--primary)', color: '#fff', border: 'none' },
    accent: { background: 'var(--accent)', color: '#1a202c', border: 'none' },
    outline: { background: 'transparent', color: 'var(--primary)', border: '1px solid var(--border-subtle)' },
    danger: { background: 'var(--status-danger-bg)', color: 'var(--status-danger-text)', border: '1px solid #f5c6cb' },
  };

  return (
    <button
      {...props}
      style={{
        padding: '10px 18px',
        borderRadius: 'var(--radius-btn)',
        fontWeight: 600,
        fontSize: '14px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        ...styles[variant],
        ...props.style,
      }}
    >
      {children}
    </button>
  );
}
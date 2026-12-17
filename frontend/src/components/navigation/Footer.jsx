export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: 'var(--primary)',
        color: 'rgba(255,255,255,0.8)',
        padding: '32px 48px',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '14px',
      }}
    >
      <div>
        <strong style={{ color: '#fff', fontFamily: 'var(--font-display)' }}>WinterAid</strong> — Coordinating winter relief so no one is left in the cold.
      </div>
      <div>© {new Date().getFullYear()} WinterAid Platform</div>
    </footer>
  );
}
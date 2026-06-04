export function StatusBadge({ risk }) {
  return (
    <span
      style={{
        display: 'inline-block', padding: '3px 10px', borderRadius: '4px',
        fontSize: '10px', fontWeight: '700', letterSpacing: '0.12em',
        fontFamily: 'monospace', color: risk.color,
        border: `1px solid ${risk.color}`, background: `${risk.color}18`,
      }}
      data-testid="risk-badge"
      data-risk={risk.id}
    >
      {risk.label}
    </span>
  );
}

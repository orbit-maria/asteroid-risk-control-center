export function StatsBar({ stats, scanDate }) {
  if (!stats) return null;
  const items = [
    { label: 'TOTAL',     value: stats.total,    color: '#888' },
    { label: 'CRÍTICO',   value: stats.critical, color: '#FF2D2D' },
    { label: 'ALTO',      value: stats.high,     color: '#FF8C00' },
    { label: 'VIGILANCIA',value: stats.medium,   color: '#FFD700' },
    { label: 'SEGURO',    value: stats.low,      color: '#00FF87' },
  ];
  return (
    <div data-testid="stats-bar"
      style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', padding: '16px 20px', background: '#080808', border: '1px solid #1a1a1a', borderRadius: '8px', marginBottom: '28px', alignItems: 'center' }}>
      <div style={{ marginRight: '8px' }}>
        <p style={{ fontSize: '9px', color: '#444', fontFamily: 'monospace', letterSpacing: '0.15em', margin: '0 0 2px' }}>FECHA DE ESCANEO</p>
        <p style={{ fontSize: '13px', color: '#666', fontFamily: 'monospace', margin: 0 }}>{scanDate}</p>
      </div>
      <div style={{ width: '1px', background: '#1a1a1a', alignSelf: 'stretch' }} />
      {items.map(item => (
        <div key={item.label} data-testid={`stat-${item.label.toLowerCase()}`}>
          <p style={{ fontSize: '9px', color: '#444', fontFamily: 'monospace', letterSpacing: '0.12em', margin: '0 0 2px' }}>{item.label}</p>
          <p style={{ fontSize: '20px', fontWeight: '700', color: item.color, fontFamily: 'monospace', margin: 0 }}>{item.value}</p>
        </div>
      ))}
    </div>
  );
}

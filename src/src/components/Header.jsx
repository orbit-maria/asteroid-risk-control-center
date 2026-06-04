export function Header({ status, onScan, onReset }) {
  const isLoading = status === 'loading';
  return (
    <header style={{ borderBottom: '1px solid #1a1a1a', padding: '20px 0 24px', marginBottom: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <p style={{ fontSize: '10px', color: '#444', fontFamily: 'monospace', letterSpacing: '0.2em', margin: '0 0 6px' }}>NASA · NEAR EARTH OBJECT PROGRAM</p>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '700', color: '#e8e8e8', letterSpacing: '-0.02em' }}>Asteroid Risk Control Center</h1>
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#444' }}>Monitorización en tiempo real — NeoWs API</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {status !== 'idle' && (
            <button onClick={onReset} data-testid="reset-button"
              style={{ padding: '10px 18px', background: 'transparent', border: '1px solid #333', borderRadius: '6px', color: '#666', fontSize: '12px', cursor: 'pointer', fontFamily: 'monospace' }}>
              RESETEAR
            </button>
          )}
          <button onClick={onScan} disabled={isLoading} data-testid="scan-button"
            style={{ padding: '10px 24px', background: isLoading ? '#0a1a0a' : '#001a0d', border: `1px solid ${isLoading ? '#1a3a1a' : '#00FF87'}`, borderRadius: '6px', color: isLoading ? '#1a5a1a' : '#00FF87', fontSize: '12px', fontWeight: '700', cursor: isLoading ? 'not-allowed' : 'pointer', fontFamily: 'monospace', letterSpacing: '0.1em' }}>
            {isLoading ? '● ESCANEANDO...' : '▶ INICIAR ESCANEO'}
          </button>
        </div>
      </div>
    </header>
  );
}

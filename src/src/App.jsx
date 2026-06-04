import { useAsteroids } from './hooks/useAsteroids';
import { Header }       from './components/Header';
import { StatsBar }     from './components/StatsBar';
import { AsteroidCard } from './components/AsteroidCard';
import './App.css';

export default function App() {
  const { asteroids, status, error, scanDate, stats, scan, reset } = useAsteroids();
  return (
    <div style={{ minHeight: '100vh', background: '#040404', color: '#e8e8e8', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
        <Header status={status} onScan={scan} onReset={reset} />
        <StatsBar stats={stats} scanDate={scanDate} />

        {status === 'idle' && (
          <div data-testid="idle-state" style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ fontSize: '48px', margin: '0 0 16px' }}>🌍</p>
            <p style={{ color: '#333', fontFamily: 'monospace', fontSize: '13px', letterSpacing: '0.15em' }}>
              SISTEMA EN ESPERA — PULSA INICIAR ESCANEO
            </p>
          </div>
        )}

        {status === 'loading' && (
          <div data-testid="loading-state" style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'spin 2s linear infinite' }}>☄️</div>
            <p style={{ color: '#1a5a1a', fontFamily: 'monospace', fontSize: '13px', letterSpacing: '0.15em' }}>
              CONECTANDO CON NASA NeoWs API...
            </p>
          </div>
        )}

        {status === 'error' && (
          <div data-testid="error-state" style={{ textAlign: 'center', padding: '60px 0', border: '1px solid #3a0000', borderRadius: '8px', background: '#0d0000' }}>
            <p style={{ fontSize: '36px', margin: '0 0 12px' }}>⚠️</p>
            <p style={{ color: '#FF2D2D', fontFamily: 'monospace', fontSize: '13px', marginBottom: '8px' }}>ERROR DE CONEXIÓN</p>
            <p style={{ color: '#666', fontSize: '12px' }}>{error}</p>
          </div>
        )}

        {status === 'success' && (
          <div
            data-testid="asteroid-grid"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}
          >
            {asteroids.length === 0 && (
              <div data-testid="empty-state" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 0' }}>
                <p style={{ fontSize: '36px', margin: '0 0 12px' }}>✅</p>
                <p style={{ color: '#1a5a1a', fontFamily: 'monospace', fontSize: '13px', letterSpacing: '0.15em' }}>
                  SIN OBJETOS DETECTADOS HOY — ESPACIO DESPEJADO
                </p>
              </div>
            )}
            {asteroids.map((asteroid, i) => (
              <AsteroidCard key={asteroid.id} asteroid={asteroid} index={i} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

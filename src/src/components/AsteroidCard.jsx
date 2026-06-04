import { StatusBadge } from './StatusBadge';
import { formatNumber } from '../utils/riskCalculator';

export function AsteroidCard({ asteroid, index }) {
  const { risk } = asteroid;
  const approach  = asteroid.close_approach_data[0];
  const distKm    = parseFloat(approach.miss_distance.kilometers);
  const distLunar = parseFloat(approach.miss_distance.lunar);
  const velKph    = parseFloat(approach.relative_velocity.kilometers_per_hour);
  const diamMin   = asteroid.estimated_diameter.kilometers.estimated_diameter_min;
  const diamMax   = asteroid.estimated_diameter.kilometers.estimated_diameter_max;

  return (
    <article
      data-testid="asteroid-card"
      data-risk={risk.id}
      style={{
        background: risk.bgColor, border: `1px solid ${risk.borderColor}`,
        borderRadius: '8px', padding: '20px',
        boxShadow: `0 0 20px ${risk.glowColor}`,
        animation: `fadeIn 0.3s ease ${index * 0.05}s both`,
        position: 'relative', overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '3px', background: risk.color }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', paddingLeft: '8px' }}>
        <div>
          <p style={{ fontSize: '11px', color: '#666', fontFamily: 'monospace', margin: '0 0 4px' }}>ID: {asteroid.neo_reference_id}</p>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: '#e8e8e8', lineHeight: 1.3 }}>{asteroid.name}</h3>
        </div>
        <StatusBadge risk={risk} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingLeft: '8px' }}>
        <DataPoint label="DISTANCIA"         value={`${formatNumber(distKm)} km`}                              sub={`${formatNumber(distLunar, 1)} dist. lunares`} color={risk.color} />
        <DataPoint label="VELOCIDAD"         value={`${formatNumber(velKph)} km/h`}                            sub="velocidad relativa"                            color={risk.color} />
        <DataPoint label="DIÁMETRO EST."     value={`${(diamMin*1000).toFixed(0)}–${(diamMax*1000).toFixed(0)} m`} sub="rango estimado"                           color={risk.color} />
        <DataPoint label="CLASIFICACIÓN NASA" value={asteroid.is_potentially_hazardous_asteroid ? '⚠ PELIGROSO' : '✓ SEGURO'} color={asteroid.is_potentially_hazardous_asteroid ? '#FF2D2D' : '#00FF87'} />
      </div>
    </article>
  );
}

function DataPoint({ label, value, sub, color }) {
  return (
    <div>
      <p style={{ fontSize: '9px', color: '#555', fontFamily: 'monospace', letterSpacing: '0.1em', margin: '0 0 3px' }}>{label}</p>
      <p style={{ fontSize: '13px', fontWeight: '700', color, margin: '0 0 2px', fontFamily: 'monospace' }}>{value}</p>
      {sub && <p style={{ fontSize: '10px', color: '#555', margin: 0 }}>{sub}</p>}
    </div>
  );
}

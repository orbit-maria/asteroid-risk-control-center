export const RISK_LEVELS = {
  CRITICAL: { id: 'CRITICAL', label: 'PELIGRO CRÍTICO', color: '#FF2D2D', bgColor: '#1a0000', borderColor: '#FF2D2D', glowColor: 'rgba(255, 45, 45, 0.4)', priority: 4 },
  HIGH:     { id: 'HIGH',     label: 'RIESGO ALTO',     color: '#FF8C00', bgColor: '#1a0d00', borderColor: '#FF8C00', glowColor: 'rgba(255, 140, 0, 0.3)',  priority: 3 },
  MEDIUM:   { id: 'MEDIUM',   label: 'VIGILANCIA',      color: '#FFD700', bgColor: '#1a1500', borderColor: '#FFD700', glowColor: 'rgba(255, 215, 0, 0.2)',  priority: 2 },
  LOW:      { id: 'LOW',      label: 'SIN AMENAZA',     color: '#00FF87', bgColor: '#001a0d', borderColor: '#00FF87', glowColor: 'rgba(0, 255, 135, 0.15)', priority: 1 },
};

const THRESHOLDS = {
  CRITICAL_DISTANCE_KM:  1_000_000,
  HIGH_DISTANCE_KM:      5_000_000,
  MEDIUM_DISTANCE_KM:   20_000_000,
  HIGH_VELOCITY_KPH:    50_000,
  LARGE_DIAMETER_KM:    0.5,
};

export function evaluateRisk(asteroid) {
  const approach    = asteroid.close_approach_data[0];
  const distKm      = parseFloat(approach.miss_distance.kilometers);
  const velKph      = parseFloat(approach.relative_velocity.kilometers_per_hour);
  const diamMaxKm   = asteroid.estimated_diameter.kilometers.estimated_diameter_max;
  const isHazardous = asteroid.is_potentially_hazardous_asteroid;

  let riskScore = 0;
  if (distKm < THRESHOLDS.CRITICAL_DISTANCE_KM)  riskScore += 4;
  else if (distKm < THRESHOLDS.HIGH_DISTANCE_KM)  riskScore += 2;
  else if (distKm < THRESHOLDS.MEDIUM_DISTANCE_KM) riskScore += 1;
  if (velKph > THRESHOLDS.HIGH_VELOCITY_KPH)      riskScore += 2;
  if (diamMaxKm > THRESHOLDS.LARGE_DIAMETER_KM)   riskScore += 2;
  if (isHazardous)                                 riskScore += 3;

  if (riskScore >= 6) return RISK_LEVELS.CRITICAL;
  if (riskScore >= 3) return RISK_LEVELS.HIGH;
  if (riskScore >= 1) return RISK_LEVELS.MEDIUM;
  return RISK_LEVELS.LOW;
}

export function formatNumber(num, decimals = 0) {
  return parseFloat(num).toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

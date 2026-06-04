import { useState, useCallback } from 'react';
import { evaluateRisk } from '../utils/riskCalculator';

const NASA_API_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY';
const BASE_URL     = 'https://api.nasa.gov/neo/rest/v1/feed';

export function useAsteroids() {
  const [asteroids, setAsteroids] = useState([]);
  const [status, setStatus]       = useState('idle');
  const [error, setError]         = useState(null);
  const [scanDate, setScanDate]   = useState(null);
  const [stats, setStats]         = useState(null);

  const scan = useCallback(async () => {
    setStatus('loading');
    setError(null);

    const today = new Date();
    const dateStr = today.getFullYear() + '-' +
      String(today.getMonth() + 1).padStart(2, '0') + '-' +
      String(today.getDate()).padStart(2, '0');

    const url = `${BASE_URL}?start_date=${dateStr}&end_date=${dateStr}&api_key=${NASA_API_KEY}`;

    try {
      const res = await fetch(url);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error?.message || `Error HTTP ${res.status}`);
      }
      const data     = await res.json();
      const raw      = data.near_earth_objects[dateStr] || [];
      const enriched = raw
        .map(a => ({ ...a, risk: evaluateRisk(a) }))
        .sort((a, b) => b.risk.priority - a.risk.priority);
      const statsData = {
        total:     enriched.length,
        critical:  enriched.filter(a => a.risk.id === 'CRITICAL').length,
        high:      enriched.filter(a => a.risk.id === 'HIGH').length,
        medium:    enriched.filter(a => a.risk.id === 'MEDIUM').length,
        low:       enriched.filter(a => a.risk.id === 'LOW').length,
        hazardous: enriched.filter(a => a.is_potentially_hazardous_asteroid).length,
      };
      setAsteroids(enriched);
      setStats(statsData);
      setScanDate(dateStr);
      setStatus('success');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    setAsteroids([]);
    setStatus('idle');
    setError(null);
    setScanDate(null);
    setStats(null);
  }, []);

  return { asteroids, status, error, scanDate, stats, scan, reset };
}

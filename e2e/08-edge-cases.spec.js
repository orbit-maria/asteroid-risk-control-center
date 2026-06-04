import { test, expect } from '@playwright/test';
import { runScan } from './helpers/utils.js';

const baseAsteroid = {
  id: 'EDGE001', neo_reference_id: 'EDGE001', name: '(2026 EDGE-X1)',
  nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=EDGE001',
  absolute_magnitude_h: 22.0,
  is_potentially_hazardous_asteroid: false,
  is_sentry_object: false,
  estimated_diameter: {
    kilometers: { estimated_diameter_min: 0.05, estimated_diameter_max: 0.1 },
    meters:     { estimated_diameter_min: 50,   estimated_diameter_max: 100 },
    miles:      { estimated_diameter_min: 0.03, estimated_diameter_max: 0.06 },
    feet:       { estimated_diameter_min: 164,  estimated_diameter_max: 328 },
  },
  close_approach_data: [{
    close_approach_date: '2026-06-03',
    close_approach_date_full: '2026-Jun-03 12:00',
    epoch_date_close_approach: 1748944800000,
    relative_velocity: { kilometers_per_second: '10.0', kilometers_per_hour: '36000.0', miles_per_hour: '22369.0' },
    miss_distance: { astronomical: '0.3', lunar: '116.7', kilometers: '44900000.0', miles: '27900000.0' },
    orbiting_body: 'Earth',
  }],
};

function makePayload(asteroids) {
  return { element_count: asteroids.length, near_earth_objects: { '2026-06-03': asteroids } };
}

test.describe('Edge cases de UI', () => {

  test('EDGE-01 — API devuelve 0 asteroides — grid vacío sin errores', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(makePayload([])) })
    );
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await page.waitForSelector('[data-testid="asteroid-grid"]', { timeout: 15000 });
    await expect(page.locator('[data-testid="asteroid-card"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="asteroid-grid"]')).toBeVisible();
  });

  test('EDGE-02 — API devuelve 1 asteroide — se muestra correctamente', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(makePayload([baseAsteroid])) })
    );
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]')).toHaveCount(1);
  });

  test('EDGE-03 — Asteroide con nombre muy largo no rompe la tarjeta', async ({ page }) => {
    const longName = { ...baseAsteroid, id: 'EDGE002', neo_reference_id: 'EDGE002',
      name: '(2026 ESTE-ES-UN-NOMBRE-DE-ASTEROIDE-EXTREMADAMENTE-LARGO-PARA-PROBAR-EL-LAYOUT-DE-LA-TARJETA)',
    };
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(makePayload([longName])) })
    );
    await page.goto('/');
    await runScan(page);
    const card = page.locator('[data-testid="asteroid-card"]').first();
    await expect(card).toBeVisible();
    await expect(card.locator('[data-testid="risk-badge"]')).toBeVisible();
  });

  test('EDGE-04 — Escanear dos veces seguidas actualiza los resultados', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(makePayload([baseAsteroid])) })
    );
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]')).toHaveCount(1);
    await page.click('[data-testid="reset-button"]');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]')).toHaveCount(1);
  });

  test('EDGE-05 — Viewport mínimo (320px) — UI no se rompe', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(makePayload([baseAsteroid])) })
    );
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]').first()).toBeVisible();
    await expect(page.locator('[data-testid="scan-button"]')).toBeVisible();
  });

  test('EDGE-06 — Viewport ultra-wide (2560px) — UI no se desborda', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(makePayload([baseAsteroid])) })
    );
    await page.setViewportSize({ width: 2560, height: 1440 });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-grid"]')).toBeVisible();
  });

  test('EDGE-07 — API devuelve 20 asteroides — todos se renderizan', async ({ page }) => {
    const many = Array.from({ length: 20 }, (_, i) => ({
      ...baseAsteroid, id: `EDGE${i + 10}`, neo_reference_id: `EDGE${i + 10}`, name: `(2026 BULK-${i + 1})`,
    }));
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(makePayload(many)) })
    );
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]')).toHaveCount(20);
  });

  test('EDGE-08 — Sin asteroides peligrosos las estadísticas muestran 0 en crítico', async ({ page }) => {
    const safe = { ...baseAsteroid, is_potentially_hazardous_asteroid: false };
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(makePayload([safe])) })
    );
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="stats-bar"]')).toBeVisible();
    await expect(page.locator('[data-testid="asteroid-card"][data-risk="LOW"]')).toBeVisible();
  });

});

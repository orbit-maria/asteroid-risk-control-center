import { test, expect } from '@playwright/test';
import { interceptNASA, runScan } from './helpers/utils.js';

function captureConsoleErrors(page) {
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  return errors;
}

const baseAsteroid = {
  id: 'CON001', neo_reference_id: 'CON001', name: '(2026 CONSOLE-TEST)',
  nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=CON001',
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

test.describe('Errores de consola', () => {

  test('CON-01 — Estado inicial no genera errores de JS en consola', async ({ page }) => {
    const errors = captureConsoleErrors(page);
    await page.goto('/');
    await page.waitForTimeout(1000);
    const jsErrors = errors.filter(e => !e.includes('favicon'));
    expect(jsErrors).toHaveLength(0);
  });

  test('CON-02 — Escaneo exitoso no genera errores de JS en consola', async ({ page }) => {
    const errors = captureConsoleErrors(page);
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    const jsErrors = errors.filter(e => !e.includes('favicon'));
    expect(jsErrors).toHaveLength(0);
  });

  test('CON-03 — Error de red no genera crashes de React en consola', async ({ page }) => {
    const errors = captureConsoleErrors(page);
    await page.route('**/api.nasa.gov/**', route => route.abort());
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await page.waitForSelector('[data-testid="error-state"]', { timeout: 15000 });
    const reactErrors = errors.filter(e =>
      e.includes('TypeError') || e.includes('Cannot read') || e.includes('undefined is not')
    );
    expect(reactErrors).toHaveLength(0);
  });

  test('CON-04 — No hay warnings de React (key duplicada, PropTypes)', async ({ page }) => {
    const warnings = [];
    page.on('console', msg => { if (msg.type() === 'warning') warnings.push(msg.text()); });
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    const reactWarnings = warnings.filter(w =>
      w.includes('Each child in a list') || w.includes('Warning:') || w.includes('key prop')
    );
    expect(reactWarnings).toHaveLength(0);
  });

  test('CON-05 — No hay requests fallidas a recursos estáticos (404)', async ({ page }) => {
    const failedRequests = [];
    page.on('response', response => {
      if (response.status() === 404) failedRequests.push(response.url());
    });
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    expect(failedRequests).toHaveLength(0);
  });

});

test.describe('Datos malformados de la API', () => {

  test('CON-06 — API devuelve JSON vacío — no rompe la aplicación', async ({ page }) => {
    const errors = captureConsoleErrors(page);
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify({ element_count: 0, near_earth_objects: {} }) })
    );
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await page.waitForSelector('[data-testid="asteroid-grid"]', { timeout: 15000 });
    const jsErrors = errors.filter(e => e.includes('TypeError') || e.includes('Cannot read'));
    expect(jsErrors).toHaveLength(0);
  });

  test('CON-07 — Velocidades en 0 — no aparece NaN en pantalla', async ({ page }) => {
    const errors = captureConsoleErrors(page);
    const asteroid = { ...baseAsteroid, id: 'CON007', neo_reference_id: 'CON007',
      close_approach_data: [{ ...baseAsteroid.close_approach_data[0],
        relative_velocity: { kilometers_per_second: '0', kilometers_per_hour: '0', miles_per_hour: '0' },
      }],
    };
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify({ element_count: 1, near_earth_objects: { '2026-06-03': [asteroid] } }) })
    );
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]').first()).not.toContainText('NaN');
    const jsErrors = errors.filter(e => e.includes('TypeError'));
    expect(jsErrors).toHaveLength(0);
  });

  test('CON-08 — Distancias en 0 — no aparece NaN en pantalla', async ({ page }) => {
    const errors = captureConsoleErrors(page);
    const asteroid = { ...baseAsteroid, id: 'CON008', neo_reference_id: 'CON008',
      close_approach_data: [{ ...baseAsteroid.close_approach_data[0],
        miss_distance: { astronomical: '0', lunar: '0', kilometers: '0', miles: '0' },
      }],
    };
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify({ element_count: 1, near_earth_objects: { '2026-06-03': [asteroid] } }) })
    );
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]').first()).toBeVisible();
    await expect(page.locator('[data-testid="asteroid-card"]').first()).not.toContainText('NaN');
  });

  test('CON-09 — Diámetros en 0 — la tarjeta no muestra valores rotos', async ({ page }) => {
    const errors = captureConsoleErrors(page);
    const asteroid = { ...baseAsteroid, id: 'CON009', neo_reference_id: 'CON009',
      estimated_diameter: {
        kilometers: { estimated_diameter_min: 0, estimated_diameter_max: 0 },
        meters:     { estimated_diameter_min: 0, estimated_diameter_max: 0 },
        miles:      { estimated_diameter_min: 0, estimated_diameter_max: 0 },
        feet:       { estimated_diameter_min: 0, estimated_diameter_max: 0 },
      },
    };
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify({ element_count: 1, near_earth_objects: { '2026-06-03': [asteroid] } }) })
    );
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]').first()).toBeVisible();
    await expect(page.locator('[data-testid="asteroid-card"]').first()).not.toContainText('NaN');
  });

  test('CON-10 — IDs duplicados — la app no crashea', async ({ page }) => {
    const errors = captureConsoleErrors(page);
    const dup1 = { ...baseAsteroid, id: 'DUPID', neo_reference_id: 'DUPID', name: '(Dup 1)' };
    const dup2 = { ...baseAsteroid, id: 'DUPID', neo_reference_id: 'DUPID', name: '(Dup 2)' };
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify({ element_count: 2, near_earth_objects: { '2026-06-03': [dup1, dup2] } }) })
    );
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-grid"]')).toBeVisible();
    const crashes = errors.filter(e => e.includes('TypeError') || e.includes('Cannot read'));
    expect(crashes).toHaveLength(0);
  });

});

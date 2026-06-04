import { test, expect } from '@playwright/test';

async function interceptWithAsteroid(page, overrides) {
  const base = {
    id: 'TEST-LOGIC',
    neo_reference_id: 'TEST-LOGIC',
    name: '(2026 TEST-LOGIC)',
    nasa_jpl_url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=TEST-LOGIC',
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

  const asteroid = {
    ...base, ...overrides,
    estimated_diameter: overrides.estimated_diameter || base.estimated_diameter,
    close_approach_data: [{
      ...base.close_approach_data[0],
      ...(overrides.close_approach_data?.[0] || {}),
      relative_velocity: {
        ...base.close_approach_data[0].relative_velocity,
        ...(overrides.close_approach_data?.[0]?.relative_velocity || {}),
      },
      miss_distance: {
        ...base.close_approach_data[0].miss_distance,
        ...(overrides.close_approach_data?.[0]?.miss_distance || {}),
      },
    }],
  };

  await page.route('**/api.nasa.gov/**', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        element_count: 1,
        near_earth_objects: { '2026-06-03': [asteroid] },
      }),
    });
  });
}

async function runScan(page) {
  await page.click('[data-testid="scan-button"]');
  await page.waitForSelector('[data-testid="asteroid-grid"]', { timeout: 15000 });
}

test.describe('Lógica de evaluación de riesgo', () => {

  test('RISK-01 — Distancia < 1M km + hazardous → nivel CRITICAL', async ({ page }) => {
    await interceptWithAsteroid(page, {
      is_potentially_hazardous_asteroid: true,
      close_approach_data: [{
        miss_distance: { astronomical: '0.004', lunar: '1.5', kilometers: '600000.0', miles: '372000.0' },
        relative_velocity: { kilometers_per_second: '18.0', kilometers_per_hour: '66000.0', miles_per_hour: '41000.0' },
      }],
    });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"][data-risk="CRITICAL"]')).toBeVisible();
  });

  test('RISK-02 — Distancia entre 1M y 5M km + hazardous → HIGH o CRITICAL', async ({ page }) => {
    await interceptWithAsteroid(page, {
      is_potentially_hazardous_asteroid: true,
      close_approach_data: [{
        miss_distance: { astronomical: '0.02', lunar: '7.7', kilometers: '3000000.0', miles: '1864000.0' },
        relative_velocity: { kilometers_per_second: '10.0', kilometers_per_hour: '36000.0', miles_per_hour: '22369.0' },
      }],
    });
    await page.goto('/');
    await runScan(page);
    const risk = await page.locator('[data-testid="asteroid-card"]').first().getAttribute('data-risk');
    expect(['HIGH', 'CRITICAL']).toContain(risk);
  });

  test('RISK-03 — Distancia entre 5M y 20M km sin hazardous → MEDIUM', async ({ page }) => {
    await interceptWithAsteroid(page, {
      is_potentially_hazardous_asteroid: false,
      close_approach_data: [{
        miss_distance: { astronomical: '0.07', lunar: '27.2', kilometers: '10000000.0', miles: '6213000.0' },
        relative_velocity: { kilometers_per_second: '8.0', kilometers_per_hour: '28800.0', miles_per_hour: '17895.0' },
      }],
    });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"][data-risk="MEDIUM"]')).toBeVisible();
  });

  test('RISK-04 — Distancia > 20M km sin hazardous → LOW', async ({ page }) => {
    await interceptWithAsteroid(page, {
      is_potentially_hazardous_asteroid: false,
      close_approach_data: [{
        miss_distance: { astronomical: '0.5', lunar: '194.6', kilometers: '75000000.0', miles: '46600000.0' },
        relative_velocity: { kilometers_per_second: '6.0', kilometers_per_hour: '21600.0', miles_per_hour: '13421.0' },
      }],
    });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"][data-risk="LOW"]')).toBeVisible();
  });

  test('RISK-05 — Badge muestra VIGILANCIA para nivel MEDIUM', async ({ page }) => {
    await interceptWithAsteroid(page, {
      is_potentially_hazardous_asteroid: false,
      close_approach_data: [{
        miss_distance: { astronomical: '0.07', lunar: '27.2', kilometers: '10000000.0', miles: '6213000.0' },
        relative_velocity: { kilometers_per_second: '8.0', kilometers_per_hour: '28800.0', miles_per_hour: '17895.0' },
      }],
    });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="risk-badge"]')).toContainText('VIGILANCIA');
  });

  test('RISK-06 — Badge muestra SIN AMENAZA para nivel LOW', async ({ page }) => {
    await interceptWithAsteroid(page, {
      is_potentially_hazardous_asteroid: false,
      close_approach_data: [{
        miss_distance: { astronomical: '0.5', lunar: '194.6', kilometers: '75000000.0', miles: '46600000.0' },
        relative_velocity: { kilometers_per_second: '6.0', kilometers_per_hour: '21600.0', miles_per_hour: '13421.0' },
      }],
    });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="risk-badge"]')).toContainText('SIN AMENAZA');
  });

  test('RISK-07 — Velocidad > 50.000 km/h sube el nivel de riesgo', async ({ page }) => {
    await interceptWithAsteroid(page, {
      is_potentially_hazardous_asteroid: false,
      close_approach_data: [{
        miss_distance: { astronomical: '0.07', lunar: '27.2', kilometers: '10000000.0', miles: '6213000.0' },
        relative_velocity: { kilometers_per_second: '16.0', kilometers_per_hour: '58000.0', miles_per_hour: '36040.0' },
      }],
    });
    await page.goto('/');
    await runScan(page);
    const risk = await page.locator('[data-testid="asteroid-card"]').first().getAttribute('data-risk');
    expect(['HIGH', 'CRITICAL']).toContain(risk);
  });

  test('RISK-08 — Diámetro > 500m sube el nivel de riesgo', async ({ page }) => {
    await interceptWithAsteroid(page, {
      is_potentially_hazardous_asteroid: false,
      estimated_diameter: {
        kilometers: { estimated_diameter_min: 0.5, estimated_diameter_max: 0.9 },
        meters:     { estimated_diameter_min: 500, estimated_diameter_max: 900 },
        miles:      { estimated_diameter_min: 0.31, estimated_diameter_max: 0.56 },
        feet:       { estimated_diameter_min: 1640, estimated_diameter_max: 2952 },
      },
      close_approach_data: [{
        miss_distance: { astronomical: '0.07', lunar: '27.2', kilometers: '10000000.0', miles: '6213000.0' },
        relative_velocity: { kilometers_per_second: '8.0', kilometers_per_hour: '28800.0', miles_per_hour: '17895.0' },
      }],
    });
    await page.goto('/');
    await runScan(page);
    const risk = await page.locator('[data-testid="asteroid-card"]').first().getAttribute('data-risk');
    expect(['HIGH', 'CRITICAL']).toContain(risk);
  });

});

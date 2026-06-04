import { test, expect } from '@playwright/test';

test.describe('Manejo de errores', () => {

  test('UI-23 — Si la API falla por red, se muestra estado de error', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route => route.abort());
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await expect(page.locator('[data-testid="error-state"]')).toBeVisible({ timeout: 15000 });
  });

  test('UI-24 — Si la API devuelve 403, se muestra estado de error', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 403, body: JSON.stringify({ error: { message: 'API key inválida' } }) })
    );
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await expect(page.locator('[data-testid="error-state"]')).toBeVisible({ timeout: 15000 });
  });

  test('UI-25 — Si la API devuelve 429 (rate limit), se muestra error', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 429, body: JSON.stringify({ error: { message: 'Rate limit excedido' } }) })
    );
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await expect(page.locator('[data-testid="error-state"]')).toBeVisible({ timeout: 15000 });
  });

  test('UI-26 — Si la API devuelve 500, se muestra estado de error', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 500, body: JSON.stringify({ error: { message: 'Internal Server Error' } }) })
    );
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await expect(page.locator('[data-testid="error-state"]')).toBeVisible({ timeout: 15000 });
  });

  test('UI-27 — Si la API devuelve 503, se muestra estado de error', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route =>
      route.fulfill({ status: 503, body: JSON.stringify({ error: { message: 'Service Unavailable' } }) })
    );
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await expect(page.locator('[data-testid="error-state"]')).toBeVisible({ timeout: 15000 });
  });

  test('UI-28 — Tras un error el botón de escaneo vuelve a estar habilitado', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route => route.abort());
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await page.waitForSelector('[data-testid="error-state"]', { timeout: 15000 });
    await expect(page.locator('[data-testid="scan-button"]')).toBeEnabled();
  });

  test('UI-29 — Tras un error se puede reintentar el escaneo', async ({ page }) => {
    let callCount = 0;
    await page.route('**/api.nasa.gov/**', async route => {
      callCount++;
      if (callCount === 1) {
        await route.abort();
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ element_count: 0, near_earth_objects: { '2026-06-03': [] } }),
        });
      }
    });
    await page.goto('/');
    // Primer intento — falla
    await page.click('[data-testid="scan-button"]');
    await page.waitForSelector('[data-testid="error-state"]', { timeout: 15000 });
    // Reintento — debe funcionar
    await page.click('[data-testid="scan-button"]');
    await page.waitForSelector('[data-testid="asteroid-grid"]', { timeout: 15000 });
    await expect(page.locator('[data-testid="asteroid-grid"]')).toBeVisible();
  });

});

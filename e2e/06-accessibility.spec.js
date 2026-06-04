import { test, expect } from '@playwright/test';
import { interceptNASA, runScan } from './helpers/utils.js';

test.describe('Accesibilidad y estructura', () => {

  test('UI-31 — La página tiene exactamente un H1', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('UI-32 — Las tarjetas usan elemento article (semántica correcta)', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('article[data-testid="asteroid-card"]')).toHaveCount(3);
  });

  test('UI-33 — El grid es visible en viewport móvil (390px)', async ({ page }) => {
    await interceptNASA(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-grid"]')).toBeVisible();
    await expect(page.locator('[data-testid="asteroid-card"]').first()).toBeVisible();
  });

  test('UI-34 — El grid es visible en viewport tablet (768px)', async ({ page }) => {
    await interceptNASA(page);
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-grid"]')).toBeVisible();
  });

  test('UI-35 — El header es visible en todos los estados', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
  });

  test('UI-36 — El botón de escaneo tiene texto descriptivo', async ({ page }) => {
    await page.goto('/');
    const text = await page.locator('[data-testid="scan-button"]').textContent();
    expect(text?.trim().length).toBeGreaterThan(0);
  });

  test('UI-37 — La página no tiene scroll horizontal en mobile', async ({ page }) => {
    await interceptNASA(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await runScan(page);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 5);
  });

  test('UI-38 — El H1 es legible y no está oculto', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    const text = await page.locator('h1').textContent();
    expect(text?.trim().length).toBeGreaterThan(0);
  });

  test('UI-39 — El estado de error muestra un mensaje legible', async ({ page }) => {
    await page.route('**/api.nasa.gov/**', route => route.abort());
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await page.waitForSelector('[data-testid="error-state"]', { timeout: 15000 });
    const text = await page.locator('[data-testid="error-state"]').textContent();
    expect(text?.trim().length).toBeGreaterThan(0);
  });

});

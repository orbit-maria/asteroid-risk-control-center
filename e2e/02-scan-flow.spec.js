import { test, expect } from '@playwright/test';
import { interceptNASA, interceptNASAWithDelay, runScan } from './helpers/utils.js';

test.describe('Flujo de escaneo', () => {

  test('UI-06 — Al pulsar escanear aparece el estado de carga', async ({ page }) => {
    await interceptNASAWithDelay(page, 800);
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await expect(page.locator('[data-testid="loading-state"]')).toBeVisible({ timeout: 3000 });
  });

  test('UI-07 — El botón se deshabilita durante la carga', async ({ page }) => {
    await interceptNASAWithDelay(page, 800);
    await page.goto('/');
    await page.click('[data-testid="scan-button"]');
    await expect(page.locator('[data-testid="scan-button"]')).toBeDisabled({ timeout: 3000 });
  });

  test('UI-08 — Tras el escaneo aparece el grid de asteroides', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-grid"]')).toBeVisible();
  });

  test('UI-09 — Se renderizan exactamente 3 tarjetas (según el mock)', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]')).toHaveCount(3);
  });

  test('UI-10 — La barra de estadísticas aparece tras el escaneo', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="stats-bar"]')).toBeVisible();
  });

  test('UI-11 — El botón RESETEAR aparece tras el escaneo', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="reset-button"]')).toBeVisible();
  });

  test('UI-12 — RESETEAR vuelve al estado idle', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    await page.click('[data-testid="reset-button"]');
    await expect(page.locator('[data-testid="idle-state"]')).toBeVisible();
    await expect(page.locator('[data-testid="asteroid-grid"]')).not.toBeVisible();
  });

});

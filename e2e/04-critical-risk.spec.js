// ============================================================
// BLOQUE 4 — Escenario de riesgo crítico
// El test más importante del proyecto: inyectamos un asteroide
// peligroso controlado mediante mock y verificamos que el sistema
// lo detecta, clasifica y alerta correctamente.
// Este escenario simula una situación real de amenaza.
// ============================================================

import { test, expect } from '@playwright/test';
import { interceptNASA, runScan } from './helpers/utils.js';

test.describe('Escenario de riesgo crítico', () => {

  test('🚨 UI-17 — Un asteroide peligroso recibe nivel CRÍTICO', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);

    // El asteroide TEST001 del mock:
    // - is_potentially_hazardous_asteroid: true
    // - distancia: 673.000 km (< umbral crítico de 1.000.000 km)
    // - velocidad: 66.600 km/h (> umbral alto de 50.000 km/h)
    // → debe clasificarse como CRITICAL
    const dangerCard = page.locator('[data-testid="asteroid-card"][data-risk="CRITICAL"]');
    await expect(dangerCard).toBeVisible();
  });

  test('🚨 UI-18 — El asteroide peligroso muestra badge PELIGRO CRÍTICO', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);

    const badge = page.locator('[data-testid="risk-badge"][data-risk="CRITICAL"]');
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('PELIGRO CRÍTICO');
  });

  test('🚨 UI-19 — El asteroide peligroso muestra clasificación NASA como PELIGROSO', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);

    const criticalCard = page.locator('[data-testid="asteroid-card"][data-risk="CRITICAL"]');
    await expect(criticalCard).toContainText('PELIGROSO');
  });

  test('🚨 UI-20 — El asteroide seguro muestra clasificación NASA como SEGURO', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);

    const safeCard = page.locator('[data-testid="asteroid-card"][data-risk="LOW"]');
    await expect(safeCard).toContainText('SEGURO');
  });

  test('🚨 UI-21 — Las estadísticas muestran el total correcto del mock', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);

    // El mock tiene 3 asteroides en total
    await expect(page.locator('[data-testid="stats-bar"]')).toContainText('3');
  });

  test('🚨 UI-22 — El asteroide crítico aparece el primero en el grid', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);

    // El sistema ordena por prioridad — el CRITICAL debe ser el primero
    const firstCard = page.locator('[data-testid="asteroid-card"]').first();
    await expect(firstCard).toContainText('2026 DANGER-X1');
  });

});

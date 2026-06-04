// ============================================================
// BLOQUE 3 — Validación de tarjetas de asteroides
// Verifica que cada tarjeta muestra los datos correctos
// y que el orden de prioridad es el esperado.
// ============================================================

import { test, expect } from '@playwright/test';
import { interceptNASA, runScan } from './helpers/utils.js';

test.describe('Tarjetas de asteroides', () => {

  test('UI-13 — Cada tarjeta muestra el nombre del asteroide', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="asteroid-card"]').first())
      .toContainText('2026 DANGER-X1');
  });

  test('UI-14 — Cada tarjeta muestra el badge de nivel de riesgo', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    await expect(page.locator('[data-testid="risk-badge"]')).toHaveCount(3);
  });

  test('UI-15 — Las tarjetas están ordenadas por prioridad (más peligroso primero)', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    const firstCard = page.locator('[data-testid="asteroid-card"]').first();
    const riskAttr  = await firstCard.getAttribute('data-risk');
    expect(['CRITICAL', 'HIGH']).toContain(riskAttr);
  });

  test('UI-16 — Cada tarjeta muestra datos de distancia y velocidad', async ({ page }) => {
    await interceptNASA(page);
    await page.goto('/');
    await runScan(page);
    const firstCard = page.locator('[data-testid="asteroid-card"]').first();
    await expect(firstCard).toContainText('DISTANCIA');
    await expect(firstCard).toContainText('VELOCIDAD');
    await expect(firstCard).toContainText('km');
  });

});

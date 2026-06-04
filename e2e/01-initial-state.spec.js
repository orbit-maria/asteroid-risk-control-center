// ============================================================
// BLOQUE 1 — Estado inicial de la aplicación
// Verifica que la UI arranca correctamente antes de cualquier
// interacción del usuario.
// ============================================================

import { test, expect } from '@playwright/test';

test.describe('Estado inicial', () => {

  test('UI-01 — La página carga y muestra el título correcto', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Asteroid|Vite/);
    await expect(page.locator('h1')).toContainText('Asteroid Risk Control Center');
  });

  test('UI-02 — El sistema arranca en estado idle con mensaje de espera', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-testid="idle-state"]')).toBeVisible();
  });

  test('UI-03 — El botón de escaneo es visible y está habilitado', async ({ page }) => {
    await page.goto('/');
    const btn = page.locator('[data-testid="scan-button"]');
    await expect(btn).toBeVisible();
    await expect(btn).toBeEnabled();
    await expect(btn).toContainText('INICIAR ESCANEO');
  });

  test('UI-04 — El botón RESETEAR NO es visible en estado idle', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-testid="reset-button"]')).not.toBeVisible();
  });

  test('UI-05 — La barra de estadísticas NO es visible antes del escaneo', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-testid="stats-bar"]')).not.toBeVisible();
  });

});

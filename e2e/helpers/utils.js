import mockData from '../fixtures/mock-nasa-response.json' assert { type: 'json' };

export async function interceptNASA(page) {
  await page.route('**/api.nasa.gov/**', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockData),
    });
  });
}

export async function interceptNASAWithDelay(page, delayMs = 800) {
  await page.route('**/api.nasa.gov/**', async route => {
    await new Promise(resolve => setTimeout(resolve, delayMs));
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockData),
    });
  });
}

export async function runScan(page) {
  await page.click('[data-testid="scan-button"]');
  await page.waitForSelector('[data-testid="asteroid-grid"]', { timeout: 15000 });
}

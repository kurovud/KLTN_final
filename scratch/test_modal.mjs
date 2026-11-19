// Open /builder, click on Case in the drawer, and take screenshot of modal
import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
  await page.goto('http://localhost:8080/builder', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // In the right sidebar, find the first item (VỎ CASE) and click its replace icon (RotateCcw / Refresh)
  const caseRow = page.locator('div:has-text("VỎ CASE")').first();
  const buttons = caseRow.locator('button');
  const count = await buttons.count();
  console.log('Buttons in case row:', count);
  if (count > 0) {
    await buttons.first().click();
  }
  await page.waitForTimeout(1000);

  await page.screenshot({ path: 'scratch/shot_modal.png' });
  console.log('Modal screenshot saved to scratch/shot_modal.png');
  await browser.close();
}

main().catch(console.error);

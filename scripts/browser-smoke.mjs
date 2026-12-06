import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  let ready = false;
  for (let i = 0; i < 30; i++) {
    try {
      const response = await fetch(baseURL);
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  assert.ok(ready, 'Preview server did not become available');

  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /Selamat datang di/ }).waitFor();
  await page.getByRole('heading', { name: /Pilih outlet JasDor terdekat/ }).waitFor();
  await page.getByRole('heading', { name: /Katalog tersedia setelah memilih outlet/ }).waitFor();

  await mkdir('artifacts', { recursive: true });
  await page.screenshot({ path: 'artifacts/jasdor-mobile.png', fullPage: true });

  // Choose one outlet first; all three brand catalogs must then be available.
  await page.locator('.outlet-body .choose').first().click();
  const brandTabs = page.locator('.catalog-brand-tab');
  await brandTabs.first().waitFor();
  assert.equal(await brandTabs.count(), 3, 'One selected outlet must expose all three brand catalogs');

  await brandTabs.filter({ hasText: 'Fore Coffee' }).click();
  const firstProduct = page.locator('.product-body button').first();
  await firstProduct.waitFor();
  await firstProduct.click();

  const customizeDialog = page.getByRole('dialog', { name: 'Atur menu' });
  await customizeDialog.waitFor();
  await customizeDialog.getByRole('button', { name: /Tambah ke keranjang/ }).click();

  await page.getByRole('button', { name: /Keranjang/ }).first().click();
  await page.getByRole('heading', { name: 'Keranjangmu' }).waitFor();
  await page.locator('input[name="customer_name"]').waitFor();
  await page.locator('input[name="customer_phone"]').waitFor();
  await page.locator('input[name="items"]').waitFor({ state: 'attached' });
  await page.getByRole('button', { name: /Buat pesanan & lanjut WhatsApp/ }).waitFor();
  await page.screenshot({ path: 'artifacts/jasdor-cart.png', fullPage: true });

  await page.getByRole('button', { name: 'Ganti tema' }).click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: 'artifacts/jasdor-desktop.png', fullPage: true });

  assert.deepEqual(errors, [], 'Browser page errors detected');
  console.log('JasDor SvelteKit smoke test passed.');
} finally {
  await browser.close();
}

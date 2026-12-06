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
    try { const response = await fetch(baseURL); if (response.ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  assert.ok(ready, 'Preview server did not become available');
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /Selamat datang di/ }).waitFor();
  await page.getByRole('heading', { name: /Pilih outlet JasDor terdekat/ }).waitFor();
  await page.getByRole('heading', { name: /Pilih outlet terdekat/ }).waitFor();
  await page.getByRole('heading', { name: /Pilih menu dari tiga brand|Katalog tersedia setelah memilih outlet/ }).waitFor();
  await mkdir('artifacts', { recursive: true });
  await page.screenshot({ path: 'artifacts/jasdor-mobile.png', fullPage: true });
  await page.getByRole('button', { name: /Pilih outlet/ }).first().click();
  assert.equal(await page.locator('.catalog-brand-tab').count(), 3, 'One selected outlet must expose all three brand catalogs');
  await page.locator('.catalog-brand-tab').filter({ hasText: 'Fore Coffee' }).click();
  await page.getByRole('button', { name: /Tambah Butterscotch/ }).click().catch(async () => {
    await page.locator('.product-body button').first().click();
  });
  await page.getByRole('button', { name: /Tambah ke keranjang/ }).click();
  await page.getByRole('button', { name: /Keranjang/ }).click();
  await page.getByRole('heading', { name: 'Keranjangmu' }).waitFor();
  await page.locator('input[name="customer_name"]').waitFor();
  await page.locator('input[name="customer_phone"]').waitFor();
  await page.locator('input[name="items"]').waitFor({ state: 'attached' });
  await page.getByRole('button', { name: /Buat pesanan & lanjut WhatsApp/ }).waitFor();
  await page.screenshot({ path: 'artifacts/jasdor-cart.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: 'artifacts/jasdor-desktop.png', fullPage: true });
  assert.deepEqual(errors, [], 'Browser page errors detected');
  console.log('JasDor SvelteKit smoke test passed.');
} finally {
  await browser.close();
}

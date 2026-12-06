import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

async function loadTs(path) {
  const source = await readFile(new URL(path, import.meta.url), 'utf8')
  const js = ts.transpile(source, { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 })
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))
}

const loaded = await Promise.all([
  loadTs('../src/data/outlets.ts'),
  loadTs('../src/data/menus.ts'),
  loadTs('../src/data/config.ts'),
])
const OUTLETS = loaded[0].OUTLETS
const MENUS = loaded[1].MENUS
const APP_OPTIONS = loaded[2].APP_OPTIONS
const STORE_CONFIG = loaded[2].STORE_CONFIG
assert.ok(STORE_CONFIG.businessName.trim(), 'business name must be configured')
assert.ok(Number.isSafeInteger(STORE_CONFIG.minimumOrder) && STORE_CONFIG.minimumOrder >= 1, 'minimum order must be a positive integer')
assert.ok(APP_OPTIONS.menuCategories.includes('Semua'), 'menu category list must include the all filter')
assert.ok(APP_OPTIONS.pickupMethods.length >= 2, 'at least pickup and delivery methods are expected')
assert.ok(APP_OPTIONS.cinemaNetworks.length >= 1, 'at least one cinema network is expected')

const outletIds = new Set()
const outletNames = new Set()
for (const outlet of OUTLETS) {
  assert.ok(outlet.id && outlet.id.trim(), 'outlet id must not be empty')
  assert.ok(!outletIds.has(outlet.id), 'duplicate outlet id: ' + outlet.id)
  outletIds.add(outlet.id)
  const outletNameKey = [outlet.brand, outlet.region, outlet.name].join('|').toLocaleLowerCase('id')
  assert.ok(!outletNames.has(outletNameKey), 'duplicate brand/region/outlet name: ' + outlet.name)
  outletNames.add(outletNameKey)
  for (const key of ['brand', 'region', 'name', 'address', 'open', 'close', 'mapQuery', 'image']) assert.ok(String(outlet[key] || '').trim(), outlet.id + ': missing ' + key)
  assert.match(outlet.open, /^([01]\d|2[0-3]):[0-5]\d$/, outlet.id + ': invalid opening time')
  assert.match(outlet.close, /^([01]\d|2[0-3]):[0-5]\d$/, outlet.id + ': invalid closing time')
  assert.equal(outlet.lat === undefined, outlet.lng === undefined, outlet.id + ': latitude/longitude must be supplied together')
  if (outlet.lat !== undefined) {
    assert.ok(outlet.lat >= -90 && outlet.lat <= 90, outlet.id + ': latitude out of range')
    assert.ok(outlet.lng >= -180 && outlet.lng <= 180, outlet.id + ': longitude out of range')
  }
}
const menuIds = new Set()
for (const item of MENUS) {
  assert.ok(item.id && item.id.trim(), 'menu id must not be empty')
  assert.ok(!menuIds.has(item.id), 'duplicate menu id: ' + item.id)
  menuIds.add(item.id)
  for (const key of ['brand', 'name', 'category', 'description', 'image']) assert.ok(String(item[key] || '').trim(), item.id + ': missing ' + key)
  assert.ok(Number.isSafeInteger(item.price) && item.price > 0, item.id + ': price must be a positive integer in IDR')
  assert.match(item.image, /^https:\/\//, item.id + ': image must use HTTPS')
}
const menuBrands = new Set(MENUS.map(item => item.brand))
for (const brand of new Set(OUTLETS.map(item => item.brand))) assert.ok(menuBrands.has(brand), 'outlet brand has no menu: ' + brand)
for (const brand of ['Kopi Kenangan','Fore Coffee','Tomoro Coffee']) {
  const brandOutlets = OUTLETS.filter(item => item.brand === brand);
  const brandMenus = MENUS.filter(item => item.brand === brand);
  assert.ok(brandOutlets.length > 0, brand + ': must have at least one sample outlet');
  assert.ok(brandMenus.length >= 10, brand + ': catalog should contain at least 10 curated items');
}
assert.ok(MENUS.length >= 90, 'catalog should include an extensive multi-brand starter menu');
console.log('Dataset integrity: ' + OUTLETS.length + ' outlets and ' + MENUS.length + ' menu items passed across all three brands.')

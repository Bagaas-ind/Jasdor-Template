import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile(new URL('../src/lib/whatsapp.ts', import.meta.url), 'utf8')
const js = ts.transpile(source, { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 })
const mod = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
assert.equal(mod.normalizeWhatsAppNumber(' +62 (812)-3456 7890 '), '6281234567890')
assert.equal(mod.normalizeWhatsAppNumber('0812.3456.7890'), '6281234567890')
assert.equal(mod.buildWhatsAppUrl('', 'Halo'), null)
assert.equal(mod.buildWhatsAppUrl('123', 'Halo'), null)
assert.equal(mod.buildWhatsAppUrl('0812-3456-7890', 'Halo'), 'https://wa.me/6281234567890?text=Halo')
assert.equal(mod.normalizeWhatsAppNumber('0062 812 3456 7890'), '6281234567890')
assert.equal(mod.buildWhatsAppUrl('6281234567890', 'Halo JasDor'), 'https://wa.me/6281234567890?text=Halo%20JasDor')
assert.equal(mod.buildWhatsAppUrl('+62 812-3456-7890', 'Order #1\nKopi'), 'https://wa.me/6281234567890?text=Order%20%231%0AKopi')
console.log('WhatsApp helper: 6 assertions passed')

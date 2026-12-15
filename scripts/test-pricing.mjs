import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile(new URL('../src/domain/pricing.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
}).outputText
const moduleUrl = 'data:text/javascript;base64,' + Buffer.from(compiled).toString('base64')
const { calculatePriceQuote, validateCheckoutQuote } = await import(moduleUrl)

const base = {
  outletId: 'outlet-test',
  productId: 'product-test',
  source: 'provider',
  costPrice: 20000,
  voucherDiscount: 1000,
  voucherFee: 500,
  serviceFee: 250,
  updatedAt: '2026-12-05T00:00:00.000Z',
  expiresAt: '2099-12-31T23:59:59.000Z',
}

const fixed = calculatePriceQuote({ ...base, marginMode: 'fixed', marginValue: 5250 })
assert.equal(fixed.netCost, 19750)
assert.equal(fixed.sellingPrice, 25000)
assert.equal(fixed.profit, 5250)
assert.equal(fixed.requiresAdminConfirmation, false)
assert.deepEqual(validateCheckoutQuote(fixed), [])

const percent = calculatePriceQuote({ ...base, marginMode: 'percent', marginValue: 20 })
assert.equal(percent.sellingPrice, 23700)
assert.equal(percent.marginPercent, 16.67)

const fallback = calculatePriceQuote({
  ...base,
  source: 'estimate',
  costPrice: null,
  sellingPrice: null,
}, 28000)
assert.equal(fallback.sellingPrice, 28000)
assert.equal(fallback.profit, null)
assert.equal(fallback.requiresAdminConfirmation, true)
assert.ok(validateCheckoutQuote(fallback).some(message => message.includes('modal')))

const expired = calculatePriceQuote({ ...base, expiresAt: '2000-01-01T00:00:00.000Z' })
assert.equal(expired.isExpired, true)
assert.ok(validateCheckoutQuote(expired).some(message => message.includes('kedaluwarsa')))

const malformedExpiry = calculatePriceQuote({ ...base, expiresAt: 'not-a-date' })
assert.equal(malformedExpiry.isExpired, true)
assert.ok(validateCheckoutQuote(malformedExpiry).length > 0)

assert.throws(() => calculatePriceQuote({ ...base, costPrice: -1 }), /non-negative/)
assert.throws(() => calculatePriceQuote({ ...base, voucherFee: Number.NaN }), /non-negative/)
assert.throws(() => calculatePriceQuote({ ...base, costPrice: Number.MAX_SAFE_INTEGER + 10 }), /safe integer range/)

const belowCost = calculatePriceQuote({ ...base, sellingPrice: 19000 })
assert.ok(validateCheckoutQuote(belowCost, 1).some(message => message.includes('margin minimum')))

console.log('Pricing domain: 8 checks passed.')

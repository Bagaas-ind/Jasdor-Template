/**
 * JasDor pricing domain.
 *
 * All amounts are integer IDR. Never trust customer-side calculations for
 * payment or fulfillment: the server must recalculate every quote.
 */

export type PriceSource = 'manual' | 'provider' | 'imported' | 'estimate'
export type MarginMode = 'fixed' | 'percent'

export type ProductPriceInput = {
  outletId: string
  productId: string
  currency?: 'IDR'
  source: PriceSource
  costPrice: number | null
  voucherDiscount?: number
  voucherFee?: number
  serviceFee?: number
  marginMode?: MarginMode
  marginValue?: number
  sellingPrice?: number | null
  updatedAt: string
  expiresAt?: string | null
}

export type PriceQuote = {
  outletId: string
  productId: string
  currency: 'IDR'
  source: PriceSource
  costPrice: number | null
  voucherDiscount: number
  voucherFee: number
  serviceFee: number
  netCost: number | null
  sellingPrice: number
  profit: number | null
  marginPercent: number | null
  updatedAt: string
  expiresAt: string | null
  isExpired: boolean
  requiresAdminConfirmation: boolean
}

const amount = (value: number | null | undefined, field: string): number => {
  if (value == null) return 0
  if (!Number.isFinite(value) || value < 0) throw new Error(`${field} must be a non-negative number`)
  const rounded = Math.round(value)
  if (!Number.isSafeInteger(rounded)) throw new Error(`${field} exceeds the safe integer range`)
  return rounded
}

export function calculatePriceQuote(input: ProductPriceInput, fallbackSellingPrice?: number): PriceQuote {
  const voucherDiscount = amount(input.voucherDiscount, 'voucherDiscount')
  const voucherFee = amount(input.voucherFee, 'voucherFee')
  const serviceFee = amount(input.serviceFee, 'serviceFee')
  const costPrice = input.costPrice == null ? null : amount(input.costPrice, 'costPrice')
  const configuredSellingPrice = input.sellingPrice == null ? null : amount(input.sellingPrice, 'sellingPrice')

  if (costPrice == null && configuredSellingPrice == null && fallbackSellingPrice == null) {
    throw new Error('A selling price or fallback selling price is required')
  }

  const netCost = costPrice == null
    ? null
    : Math.max(0, costPrice - voucherDiscount + voucherFee + serviceFee)

  let sellingPrice = configuredSellingPrice ?? 0
  if (configuredSellingPrice == null && netCost != null) {
    const marginValue = amount(input.marginValue, 'marginValue')
    const margin = input.marginMode === 'percent'
      ? Math.round(netCost * marginValue / 100)
      : marginValue
    sellingPrice = netCost + margin
  } else if (configuredSellingPrice == null) {
    sellingPrice = amount(fallbackSellingPrice, 'fallbackSellingPrice')
  }

  const profit = netCost == null ? null : sellingPrice - netCost
  const marginPercent = profit == null || sellingPrice === 0
    ? null
    : Number((profit / sellingPrice * 100).toFixed(2))
  const now = Date.now()
  const expiresAt = input.expiresAt ?? null
  const expiryTimestamp = expiresAt ? Date.parse(expiresAt) : null
  const isExpired = expiresAt ? expiryTimestamp === null || !Number.isFinite(expiryTimestamp) || expiryTimestamp <= now : false

  return {
    outletId: input.outletId,
    productId: input.productId,
    currency: 'IDR',
    source: input.source,
    costPrice,
    voucherDiscount,
    voucherFee,
    serviceFee,
    netCost,
    sellingPrice,
    profit,
    marginPercent,
    updatedAt: input.updatedAt,
    expiresAt,
    isExpired,
    requiresAdminConfirmation: input.source !== 'provider' || isExpired || costPrice == null,
  }
}

/** Reject malformed, stale or unprofitable quotes before server-side checkout. */
export function validateCheckoutQuote(quote: PriceQuote, minimumProfit = 0): string[] {
  const errors: string[] = []
  if (quote.isExpired) errors.push('Harga sudah kedaluwarsa; perbarui harga terlebih dahulu.')
  if (quote.costPrice == null || quote.netCost == null) errors.push('Harga modal belum tersedia.')
  if (quote.requiresAdminConfirmation) errors.push('Harga perlu dikonfirmasi admin.')
  if (quote.profit != null && quote.profit < minimumProfit) errors.push('Harga jual berada di bawah margin minimum.')
  if (!Number.isSafeInteger(quote.sellingPrice) || quote.sellingPrice <= 0) errors.push('Harga jual tidak valid.')
  return errors
}

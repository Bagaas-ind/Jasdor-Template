/** Build a safe WhatsApp Click-to-Chat URL for manual order handoff. */
export function normalizeWhatsAppNumber(value: string): string {
  const digits = value.trim().replace(/\D/g, '')
  if (digits.startsWith('00')) return digits.slice(2)
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  return digits
}

export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const number = normalizeWhatsAppNumber(phone)
  if (!/^\d{8,15}$/.test(number)) return null
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

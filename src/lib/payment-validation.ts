export type MockCardDetails = {
  number: string
  expiry: string
  cvv: string
  name: string
}

export function isValidUpi(value: string) {
  return /^[\w.-]+@[\w.-]+$/.test(value.trim())
}

export function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.match(/.{1,4}/g)?.join(' ') ?? ''
}

export function formatCardExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function getCardBrand(value: string) {
  const digits = value.replace(/\D/g, '')
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2(?:2(?:2[1-9]|[3-9]\d)|[3-6]\d{2}|7(?:0\d|1\d|20)))/.test(digits)) return 'Mastercard'
  if (/^(508|606|607|608|65|81|82)/.test(digits)) return 'RuPay'
  return undefined
}

export function isValidCardExpiry(value: string, now = new Date()) {
  const expiry = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value)
  if (!expiry) return false

  const month = Number(expiry[1])
  const year = 2000 + Number(expiry[2])
  const expiryDate = new Date(year, month, 0, 23, 59, 59, 999)
  return expiryDate >= now
}

export function isValidMockCard(card: MockCardDetails, now = new Date()) {
  const digits = card.number.replace(/\D/g, '')
  return digits.length === 16 &&
    getCardBrand(digits) !== undefined &&
    isValidCardExpiry(card.expiry, now) &&
    /^\d{3}$/.test(card.cvv) &&
    card.name.trim().length >= 2
}

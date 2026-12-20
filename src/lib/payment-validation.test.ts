import { describe, expect, it } from 'vitest'
import { formatCardExpiry, formatCardNumber, getCardBrand, isValidCardExpiry, isValidMockCard, isValidUpi } from './payment-validation'

describe('mock payment validation', () => {
  it('formats card number and expiry without retaining non-numeric characters', () => {
    expect(formatCardNumber('4111-1111 1111 1111 9')).toBe('4111 1111 1111 1111')
    expect(formatCardExpiry('1228')).toBe('12/28')
  })

  it('recognizes the supported card brands', () => {
    expect(getCardBrand('4111')).toBe('Visa')
    expect(getCardBrand('5555')).toBe('Mastercard')
    expect(getCardBrand('2222')).toBe('Mastercard')
    expect(getCardBrand('6521')).toBe('RuPay')
    expect(getCardBrand('1234')).toBeUndefined()
  })

  it('requires a supported card, valid future expiry, CVV and cardholder name', () => {
    const card = { number: '4111 1111 1111 1111', expiry: '12/28', cvv: '123', name: 'Demo Shopper' }
    const now = new Date('2027-01-01T00:00:00')
    expect(isValidMockCard(card, now)).toBe(true)
    expect(isValidCardExpiry('12/28', now)).toBe(true)
    expect(isValidCardExpiry('01/26', now)).toBe(false)
    expect(isValidMockCard({ ...card, name: '' }, now)).toBe(false)
    expect(isValidMockCard({ ...card, expiry: '01/26' }, now)).toBe(false)
  })

  it('accepts a demo UPI ID and rejects malformed IDs', () => {
    expect(isValidUpi('demo.user@bank')).toBe(true)
    expect(isValidUpi('not-a-vpa')).toBe(false)
  })
})

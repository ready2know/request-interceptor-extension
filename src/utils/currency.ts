import type { Balance } from "~src/config/defaults"

export interface CurrencyConversionRates {
  CNY_TO_USD: number
  UAH_TO_USD: number
}

// Mock exchange rates - in production, these would be fetched from a real API
export const MOCK_EXCHANGE_RATES: CurrencyConversionRates = {
  CNY_TO_USD: 1 / 7.2,
  UAH_TO_USD: 1 / 41.5
}

/**
 * Converts a balance amount to USD using mock exchange rates
 * @param balance - The balance data to convert
 * @param rates - Optional custom exchange rates, defaults to MOCK_EXCHANGE_RATES
 * @returns The amount converted to USD
 */
export function convertToUSD(balance: Balance, rates: CurrencyConversionRates = MOCK_EXCHANGE_RATES): number {
  if (balance.currency === "USD") {
    return balance.amount
  }
  
  if (balance.currency === "CNY") {
    return balance.amount * rates.CNY_TO_USD
  }
  
  if (balance.currency === "UAH") {
    return balance.amount * rates.UAH_TO_USD
  }
  
  // For unknown currencies, return 0 to avoid affecting totals
  return 0
}

/**
 * Calculates the total USD value from an array of balances
 * Only includes balances that have actual data (hasData !== false)
 * @param balances - Array of balance data
 * @param rates - Optional custom exchange rates, defaults to MOCK_EXCHANGE_RATES
 * @returns Total value in USD
 */
export function getTotalUSD(balances: Balance[], rates?: CurrencyConversionRates): number {
  return balances
    .filter(balance => balance.hasData !== false) // Only count balances with actual data
    .reduce((total, balance) => total + convertToUSD(balance, rates), 0)
}

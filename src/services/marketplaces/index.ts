import { SteamService } from "./SteamService"
import { CSFloatService } from "./CSFloatService"
import { Buff163Service } from "./Buff163Service"
import { CSMoneyMarketService, CSMoneyTradeService } from "./CSMoneyService"
import type { MarketplaceBalanceService } from "~src/types/balance"

// Registry of all marketplace services
export const marketplaceServices: Record<string, MarketplaceBalanceService> = {
  steam: new SteamService(),
  csfloat: new CSFloatService(),
  buff163: new Buff163Service(),
  csmoney_market: new CSMoneyMarketService(),
  csmoney_trade: new CSMoneyTradeService()
}

/**
 * Get marketplace service by ID
 */
export function getMarketplaceService(marketplaceId: string): MarketplaceBalanceService | null {
  return marketplaceServices[marketplaceId] || null
}

/**
 * Get all available marketplace IDs
 */
export function getAvailableMarketplaces(): string[] {
  return Object.keys(marketplaceServices)
}

/**
 * Check if marketplace is supported
 */
export function isMarketplaceSupported(marketplaceId: string): boolean {
  return marketplaceId in marketplaceServices
}

export * from "./BaseMarketplaceService"
export * from "./SteamService"
export * from "./CSFloatService"
export * from "./Buff163Service"
export * from "./CSMoneyService"

import { Storage } from "@plasmohq/storage"
import type { BalanceData, BalanceStorageData } from "~src/types/balance"

export class BalanceStorageService {
  private storage: Storage
  private readonly STORAGE_KEY = "trade-hub-balances"

  constructor() {
    this.storage = new Storage()
  }

  /**
   * Get all stored balance data
   */
  async getBalances(): Promise<BalanceStorageData> {
    const defaultData: BalanceStorageData = {
      balances: {},
      lastFullSync: new Date(0),
      syncInProgress: false
    }

    try {
      const stored = await this.storage.get(this.STORAGE_KEY)
      if (!stored) return defaultData

      return {
        ...defaultData,
        ...stored,
        lastFullSync: new Date(stored.lastFullSync || 0)
      }
    } catch (error) {
      console.error("Error reading balance storage:", error)
      return defaultData
    }
  }

  /**
   * Get balance for a specific marketplace
   */
  async getMarketplaceBalance(marketplaceId: string): Promise<BalanceData | null> {
    const data = await this.getBalances()
    const balance = data.balances[marketplaceId]
    
    if (!balance) return null

    return {
      ...balance,
      lastUpdated: new Date(balance.lastUpdated)
    }
  }

  /**
   * Update balance for a specific marketplace
   */
  async updateMarketplaceBalance(marketplaceId: string, balance: BalanceData): Promise<void> {
    const data = await this.getBalances()
    
    data.balances[marketplaceId] = {
      ...balance,
      lastUpdated: new Date()
    }

    await this.storage.set(this.STORAGE_KEY, data)
  }

  /**
   * Update multiple marketplace balances
   */
  async updateMultipleBalances(balances: Record<string, BalanceData>): Promise<void> {
    const data = await this.getBalances()
    
    Object.entries(balances).forEach(([marketplaceId, balance]) => {
      data.balances[marketplaceId] = {
        ...balance,
        lastUpdated: new Date()
      }
    })

    await this.storage.set(this.STORAGE_KEY, data)
  }

  /**
   * Set sync status
   */
  async setSyncStatus(inProgress: boolean): Promise<void> {
    const data = await this.getBalances()
    data.syncInProgress = inProgress
    
    if (!inProgress) {
      data.lastFullSync = new Date()
    }

    await this.storage.set(this.STORAGE_KEY, data)
  }

  /**
   * Check if data is stale (older than specified minutes)
   */
  async isDataStale(marketplaceId: string, maxAgeMinutes: number = 30): Promise<boolean> {
    const balance = await this.getMarketplaceBalance(marketplaceId)
    
    if (!balance) return true

    const ageMs = Date.now() - balance.lastUpdated.getTime()
    const maxAgeMs = maxAgeMinutes * 60 * 1000
    
    return ageMs > maxAgeMs
  }

  /**
   * Clear all balance data
   */
  async clearAllBalances(): Promise<void> {
    const defaultData: BalanceStorageData = {
      balances: {},
      lastFullSync: new Date(0),
      syncInProgress: false
    }

    await this.storage.set(this.STORAGE_KEY, defaultData)
  }

  /**
   * Remove balance for a specific marketplace
   */
  async removeMarketplaceBalance(marketplaceId: string): Promise<void> {
    const data = await this.getBalances()
    delete data.balances[marketplaceId]
    await this.storage.set(this.STORAGE_KEY, data)
  }

  /**
   * Get balances formatted for UI consumption
   */
  async getFormattedBalances(): Promise<Array<{
    marketplaceId: string
    currency: string
    amount: number
    lastUpdated: Date
    status: 'success' | 'error' | 'loading'
    error?: string
  }>> {
    const data = await this.getBalances()
    
    return Object.entries(data.balances).map(([marketplaceId, balance]) => ({
      ...balance,
      lastUpdated: new Date(balance.lastUpdated)
    }))
  }
}

// Singleton instance
export const balanceStorage = new BalanceStorageService()

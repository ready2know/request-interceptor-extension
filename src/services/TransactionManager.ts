import { transactionStorage } from "./storage/transactionStorage"
import { getMarketplaceService, isMarketplaceSupported } from "./marketplaces"
import { getMarketplaceSettings, getApiKeys, STORAGE_KEYS, type MarketplaceSettings, type ApiKeySettings } from "~src/config/defaults"
import { Storage } from "@plasmohq/storage"
import type { 
  TransactionSyncOptions, 
  TransactionSyncResult, 
  TransactionData,
  MarketplaceCredentials
} from "~src/types/transaction"

export class TransactionManager {
  private syncPromise: Promise<TransactionSyncResult> | null = null
  private storage: Storage

  constructor() {
    this.storage = new Storage()
  }

  /**
   * Get marketplace settings (storage-safe)
   */
  private async getMarketplaceSettingsSafe(): Promise<MarketplaceSettings[]> {
    try {
      // Try localStorage first (if available)
      if (typeof localStorage !== 'undefined') {
        return getMarketplaceSettings()
      }
      // Fall back to chrome.storage
      const settings = await this.storage.get(STORAGE_KEYS.MARKETPLACE_SETTINGS)
      return settings || []
    } catch (error) {
      console.warn('Failed to get marketplace settings:', error)
      return []
    }
  }

  /**
   * Get API keys (storage-safe)
   */
  private async getApiKeysSafe(): Promise<ApiKeySettings> {
    try {
      // Try localStorage first (if available)
      if (typeof localStorage !== 'undefined') {
        return getApiKeys()
      }
      // Fall back to chrome.storage
      const apiKeys = await this.storage.get(STORAGE_KEYS.API_KEYS)
      return apiKeys || {}
    } catch (error) {
      console.warn('Failed to get API keys:', error)
      return {}
    }
  }

  /**
   * Sync transactions for enabled marketplaces
   */
  async syncTransactions(options: TransactionSyncOptions = {}): Promise<TransactionSyncResult> {
    console.log('Syncing transactions with options:', options)
    // Prevent concurrent syncs
    if (this.syncPromise && !options.forceRefresh) {
      return this.syncPromise
    }

    this.syncPromise = this.performSync(options)
    return this.syncPromise
  }

  private async performSync(options: TransactionSyncOptions): Promise<TransactionSyncResult> {
    console.log('Performing transaction sync with options:', options)
    const result: TransactionSyncResult = {
      success: false,
      updatedMarketplaces: [],
      failedMarketplaces: [],
      errors: {},
      timestamp: new Date(),
      totalTransactions: 0
    }

    try {
      // Mark sync as in progress
      await transactionStorage.setSyncStatus(true)

      const marketplaceSettings = await this.getMarketplaceSettingsSafe()
      const apiKeys = await this.getApiKeysSafe()

      // Get marketplaces to sync
      const marketplacesToSync = options.marketplaceIds || 
        marketplaceSettings
          .filter(setting => setting.syncEnabled)
          .map(setting => setting.id)

      if (marketplacesToSync.length === 0) {
        result.success = true
        return result
      }

      // Sync each marketplace
      const syncPromises = marketplacesToSync.map(marketplaceId => 
      {  
        console.log('Syncing transactions for marketplace:', marketplaceId);
        return this.syncSingleMarketplace(marketplaceId, apiKeys, options)
      }
      )

      const syncResults = await Promise.allSettled(syncPromises)

      // Process results
      syncResults.forEach((promiseResult, index) => {
        const marketplaceId = marketplacesToSync[index]
        console.log('Transaction sync promise result:', promiseResult)

        if (promiseResult.status === 'fulfilled' && promiseResult.value.success) {
          console.log('Marketplace transactions synced successfully:', promiseResult)
          result.updatedMarketplaces.push(marketplaceId)
          result.totalTransactions += promiseResult.value.transactionCount || 0
        } else {
          console.log('Marketplace transaction sync failed:', marketplaceId)
          result.failedMarketplaces.push(marketplaceId)
          const error = promiseResult.status === 'rejected' 
            ? promiseResult.reason?.message || 'Unknown error'
            : promiseResult.value.error || 'Sync failed'
          result.errors[marketplaceId] = error
        }
      })

      result.success = result.updatedMarketplaces.length > 0 || result.failedMarketplaces.length === 0

    } catch (error) {
      result.errors['general'] = error.message || 'Sync failed'
    } finally {
      // Mark sync as complete
      await transactionStorage.setSyncStatus(false)
      this.syncPromise = null
    }

    return result
  }

  private async syncSingleMarketplace(
    marketplaceId: string, 
    apiKeys: any, 
    options: TransactionSyncOptions
  ): Promise<{ success: boolean; error?: string; transactionCount?: number }> {
    try {
      // Check if marketplace is supported
      if (!isMarketplaceSupported(marketplaceId)) {
        throw new Error(`Marketplace ${marketplaceId} is not supported`)
      }

      // Skip if data is fresh and not forcing refresh
      if (!options.forceRefresh) {
        const isStale = await transactionStorage.isDataStale(marketplaceId, 60) // 60 minutes for transactions
        if (!isStale) {
          return { success: true }
        }
      }

      // Get marketplace service
      const service = getMarketplaceService(marketplaceId)
      if (!service) {
        throw new Error(`Service not found for marketplace ${marketplaceId}`)
      }

      // Prepare credentials
      const credentials: MarketplaceCredentials = {}
      const marketplaceApiKey = apiKeys[marketplaceId]
      
      if (marketplaceApiKey?.apiKey) {
        credentials.apiKey = marketplaceApiKey.apiKey
      }

      // For session-based auth, we'd need to get session cookies
      // This is a placeholder - in real implementation, you'd get these from browser storage
      if (service.getRequiredCredentials().includes('sessionCookie')) {
        // credentials.sessionCookie = await this.getSessionCookie(marketplaceId)
      }

      // Fetch transactions
      console.log('Fetching transactions for marketplace:', marketplaceId)
      const fetchResult = await service.fetchTransactions(credentials)
      
      if (!fetchResult.success || !fetchResult.data) {
        throw new Error(fetchResult.error || 'Failed to fetch transactions')
      }

      // Store the results
      await transactionStorage.updateMarketplaceTransactions(marketplaceId, fetchResult.data)

      return { success: true, transactionCount: fetchResult.data.length }

    } catch (error) {
      // Store empty data with error state for this marketplace
      console.error(`Error syncing transactions for ${marketplaceId}:`, error)
      
      return { success: false, error: error.message }
    }
  }

  /**
   * Get current transactions from storage
   */
  async getTransactions(): Promise<TransactionData[]> {
    return transactionStorage.getFormattedTransactions()
  }

  /**
   * Get transactions for specific marketplace
   */
  async getMarketplaceTransactions(marketplaceId: string): Promise<TransactionData[]> {
    return transactionStorage.getMarketplaceTransactions(marketplaceId)
  }

  /**
   * Check if sync is currently in progress
   */
  async isSyncInProgress(): Promise<boolean> {
    const data = await transactionStorage.getTransactions()
    return data.syncInProgress
  }

  /**
   * Force refresh transactions for specific marketplace
   */
  async refreshMarketplaceTransactions(marketplaceId: string): Promise<boolean> {
    console.log('Refreshing transactions for marketplace:', marketplaceId)
    const result = await this.syncTransactions({
      forceRefresh: true,
      marketplaceIds: [marketplaceId]
    })

    return result.updatedMarketplaces.includes(marketplaceId)
  }

  /**
   * Clear all stored transactions
   */
  async clearAllTransactions(): Promise<void> {
    return transactionStorage.clearAllTransactions()
  }

  /**
   * Get last sync time
   */
  async getLastSyncTime(): Promise<Date> {
    const data = await transactionStorage.getTransactions()
    return data.lastFullSync
  }

  /**
   * Get sync status and stats
   */
  async getSyncStatus(): Promise<{
    inProgress: boolean
    lastSync: Date
    totalMarketplaces: number
    enabledMarketplaces: number
  }> {
    const data = await transactionStorage.getTransactions()
    const settings = await this.getMarketplaceSettingsSafe()
    
    return {
      inProgress: data.syncInProgress,
      lastSync: data.lastFullSync,
      totalMarketplaces: settings.length,
      enabledMarketplaces: settings.filter(s => s.syncEnabled).length
    }
  }

  /**
   * Clean up old transactions (older than specified days)
   */
  async cleanupOldTransactions(olderThanDays: number = 90): Promise<void> {
    return transactionStorage.cleanupOldTransactions(olderThanDays)
  }
}

// Singleton instance
export const transactionManager = new TransactionManager()

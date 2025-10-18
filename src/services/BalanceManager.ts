import { balanceStorage } from "./storage/balanceStorage"
import { getMarketplaceService, isMarketplaceSupported } from "./marketplaces"
import { getMarketplaceSettings, getApiKeys, STORAGE_KEYS, type MarketplaceSettings, type ApiKeySettings } from "~src/config/defaults"
import { Storage } from "@plasmohq/storage"
import type { 
  BalanceSyncOptions, 
  BalanceSyncResult, 
  BalanceData,
  MarketplaceCredentials
} from "~src/types/balance"

export class BalanceManager {
  private syncPromise: Promise<BalanceSyncResult> | null = null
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
   * Sync balances for enabled marketplaces
   */
  async syncBalances(options: BalanceSyncOptions = {}): Promise<BalanceSyncResult> {
    console.log('Syncing balances with options:', options)
    // Prevent concurrent syncs
    if (this.syncPromise && !options.forceRefresh) {
      return this.syncPromise
    }

    this.syncPromise = this.performSync(options)
    return this.syncPromise
  }

  private async performSync(options: BalanceSyncOptions): Promise<BalanceSyncResult> {
    console.log('Performing sync with options:', options)
    const result: BalanceSyncResult = {
      success: false,
      updatedMarketplaces: [],
      failedMarketplaces: [],
      errors: {},
      timestamp: new Date()
    }

    try {
      // Mark sync as in progress
      await balanceStorage.setSyncStatus(true)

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
        console.log('Syncing marketplace:', marketplaceId);
        return this.syncSingleMarketplace(marketplaceId, apiKeys, options)
      }
      )

      const syncResults = await Promise.allSettled(syncPromises)

      // Process results
      syncResults.forEach((promiseResult, index) => {
        const marketplaceId = marketplacesToSync[index]
        console.log('Promise result:', promiseResult)

        if (promiseResult.status === 'fulfilled' && promiseResult.value.success) {
          console.log('Marketplace synced successfully:', promiseResult)
          result.updatedMarketplaces.push(marketplaceId)
        } else {
          console.log('Marketplace synced failed:', marketplaceId)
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
      await balanceStorage.setSyncStatus(false)
      this.syncPromise = null
    }

    return result
  }

  private async syncSingleMarketplace(
    marketplaceId: string, 
    apiKeys: any, 
    options: BalanceSyncOptions
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if marketplace is supported
      if (!isMarketplaceSupported(marketplaceId)) {
        throw new Error(`Marketplace ${marketplaceId} is not supported`)
      }

      // Skip if data is fresh and not forcing refresh
      if (!options.forceRefresh) {
        const isStale = await balanceStorage.isDataStale(marketplaceId, 30) // 30 minutes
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

      // // Validate credentials
      // const hasValidCredentials = await service.validateCredentials(credentials)
      // if (!hasValidCredentials) {
      //   throw new Error('Invalid or missing credentials')
      // }

      // Fetch balance
      console.log('Fetching app info for marketplace:', marketplaceId)
      const fetchResult = await service.fetchAppInfo(credentials)
      
      if (!fetchResult.success || !fetchResult.data) {
        throw new Error(fetchResult.error || 'Failed to fetch balance')
      }

      // Store the result
      await balanceStorage.updateMarketplaceBalance(marketplaceId, fetchResult.data)

      return { success: true }

    } catch (error) {
      // Store error state
      const errorData: BalanceData = {
        marketplaceId,
        currency: 'USD',
        amount: 0,
        lastUpdated: new Date(),
        status: 'error',
        error: error.message
      }
      
      await balanceStorage.updateMarketplaceBalance(marketplaceId, errorData)
      
      return { success: false, error: error.message }
    }
  }

  /**
   * Get current balances from storage
   */
  async getBalances(): Promise<BalanceData[]> {
    const formatted = await balanceStorage.getFormattedBalances()
    return formatted
  }

  /**
   * Get balance for specific marketplace
   */
  async getMarketplaceBalance(marketplaceId: string): Promise<BalanceData | null> {
    return balanceStorage.getMarketplaceBalance(marketplaceId)
  }

  /**
   * Check if sync is currently in progress
   */
  async isSyncInProgress(): Promise<boolean> {
    const data = await balanceStorage.getBalances()
    return data.syncInProgress
  }

  /**
   * Force refresh balance for specific marketplace
   */
  async refreshMarketplaceBalance(marketplaceId: string): Promise<boolean> {
    console.log('Refreshing balance for marketplace:', marketplaceId)
    const result = await this.syncBalances({
      forceRefresh: true,
      marketplaceIds: [marketplaceId]
    })

    return result.updatedMarketplaces.includes(marketplaceId)
  }

  /**
   * Clear all stored balances
   */
  async clearAllBalances(): Promise<void> {
    return balanceStorage.clearAllBalances()
  }

  /**
   * Get last sync time
   */
  async getLastSyncTime(): Promise<Date> {
    const data = await balanceStorage.getBalances()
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
    const data = await balanceStorage.getBalances()
    const settings = await this.getMarketplaceSettingsSafe()
    
    return {
      inProgress: data.syncInProgress,
      lastSync: data.lastFullSync,
      totalMarketplaces: settings.length,
      enabledMarketplaces: settings.filter(s => s.syncEnabled).length
    }
  }
}

// Singleton instance
export const balanceManager = new BalanceManager()

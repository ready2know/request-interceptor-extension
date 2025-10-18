import { Storage } from "@plasmohq/storage"
import type { TransactionData, TransactionStorageData } from "~src/types/transaction"

export class TransactionStorageService {
  private storage: Storage
  private STORAGE_KEY = "trade-hub-transactions"

  constructor() {
    this.storage = new Storage()
  }

  /**
   * Get all transactions from storage
   */
  async getTransactions(): Promise<TransactionStorageData> {
    try {
      const data = await this.storage.get(this.STORAGE_KEY)
      
      if (data) {
        // Parse dates
        const parsed = {
          ...data,
          lastFullSync: new Date(data.lastFullSync),
          transactions: Object.fromEntries(
            Object.entries(data.transactions || {}).map(([marketplaceId, transactions]) => [
              marketplaceId,
              (transactions as any[]).map(tx => ({
                ...tx,
                date: new Date(tx.date),
                lastUpdated: new Date(tx.lastUpdated)
              }))
            ])
          )
        }
        return parsed
      }

      const defaultData: TransactionStorageData = {
        transactions: {},
        lastFullSync: new Date(0),
        syncInProgress: false
      }

      return defaultData
    } catch (error) {
      console.error('Error getting transactions from storage:', error)
      
      const defaultData: TransactionStorageData = {
        transactions: {},
        lastFullSync: new Date(0),
        syncInProgress: false
      }

      return defaultData
    }
  }

  /**
   * Get transactions for a specific marketplace
   */
  async getMarketplaceTransactions(marketplaceId: string): Promise<TransactionData[]> {
    const data = await this.getTransactions()
    const transactions = data.transactions[marketplaceId] || []
    
    return transactions.map(tx => ({
      ...tx,
      date: new Date(tx.date),
      lastUpdated: new Date(tx.lastUpdated)
    }))
  }

  /**
   * Update transactions for a specific marketplace
   */
  async updateMarketplaceTransactions(marketplaceId: string, transactions: TransactionData[]): Promise<void> {
    try {
      const currentData = await this.getTransactions()
      
      const updatedData: TransactionStorageData = {
        ...currentData,
        transactions: {
          ...currentData.transactions,
          [marketplaceId]: transactions.map(tx => ({
            ...tx,
            lastUpdated: new Date()
          }))
        },
        lastFullSync: new Date()
      }

      await this.storage.set(this.STORAGE_KEY, updatedData)
    } catch (error) {
      console.error('Error updating marketplace transactions:', error)
      throw error
    }
  }

  /**
   * Get all transactions in a flattened format for UI display
   */
  async getFormattedTransactions(): Promise<TransactionData[]> {
    const data = await this.getTransactions()
    const allTransactions: TransactionData[] = []

    Object.values(data.transactions).forEach(marketplaceTransactions => {
      allTransactions.push(...marketplaceTransactions)
    })

    // Sort by date descending (newest first)
    return allTransactions.sort((a, b) => b.date.getTime() - a.date.getTime())
  }

  /**
   * Check if transaction data is stale for a marketplace
   */
  async isDataStale(marketplaceId: string, maxAgeMinutes: number = 30): Promise<boolean> {
    const transactions = await this.getMarketplaceTransactions(marketplaceId)
    
    if (transactions.length === 0) {
      return true // No data is considered stale
    }

    const oldestAllowedTime = new Date(Date.now() - maxAgeMinutes * 60 * 1000)
    const lastTransaction = transactions[0] // They're sorted by date desc
    
    return lastTransaction.lastUpdated < oldestAllowedTime
  }

  /**
   * Set sync status
   */
  async setSyncStatus(inProgress: boolean): Promise<void> {
    try {
      const currentData = await this.getTransactions()
      const updatedData: TransactionStorageData = {
        ...currentData,
        syncInProgress: inProgress
      }

      await this.storage.set(this.STORAGE_KEY, updatedData)
    } catch (error) {
      console.error('Error setting sync status:', error)
      throw error
    }
  }

  /**
   * Clear all stored transactions
   */
  async clearAllTransactions(): Promise<void> {
    try {
      const defaultData: TransactionStorageData = {
        transactions: {},
        lastFullSync: new Date(0),
        syncInProgress: false
      }

      await this.storage.set(this.STORAGE_KEY, defaultData)
    } catch (error) {
      console.error('Error clearing transactions:', error)
      throw error
    }
  }

  /**
   * Add a single transaction to a marketplace
   */
  async addTransaction(marketplaceId: string, transaction: TransactionData): Promise<void> {
    try {
      const currentTransactions = await this.getMarketplaceTransactions(marketplaceId)
      
      // Check if transaction already exists (by ID)
      const exists = currentTransactions.some(tx => tx.id === transaction.id)
      if (exists) {
        return // Don't add duplicates
      }

      const updatedTransactions = [transaction, ...currentTransactions]
        .sort((a, b) => b.date.getTime() - a.date.getTime()) // Keep sorted

      await this.updateMarketplaceTransactions(marketplaceId, updatedTransactions)
    } catch (error) {
      console.error('Error adding transaction:', error)
      throw error
    }
  }

  /**
   * Remove transactions older than specified days
   */
  async cleanupOldTransactions(olderThanDays: number = 90): Promise<void> {
    try {
      const data = await this.getTransactions()
      const cutoffDate = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000)

      const cleanedTransactions: Record<string, TransactionData[]> = {}

      Object.entries(data.transactions).forEach(([marketplaceId, transactions]) => {
        cleanedTransactions[marketplaceId] = transactions.filter(tx => 
          tx.date > cutoffDate
        )
      })

      const updatedData: TransactionStorageData = {
        ...data,
        transactions: cleanedTransactions
      }

      await this.storage.set(this.STORAGE_KEY, updatedData)
    } catch (error) {
      console.error('Error cleaning up old transactions:', error)
      throw error
    }
  }
}

// Singleton instance
export const transactionStorage = new TransactionStorageService()

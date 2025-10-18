import { useState, useEffect, useCallback } from "react"
import { transactionManager } from "~src/services/TransactionManager"
import { getMarketplaceSettings } from "~src/config/defaults"
import { marketplaceIcons } from "~src/assets/marketplaces"
import type { TransactionData } from "~src/types/transaction"
import type { Transaction, MarketplaceSettings } from "~src/config/defaults"

interface UseTransactionsResult {
  transactions: Transaction[]
  isLoading: boolean
  isSyncing: boolean
  lastSyncTime: Date | null
  refreshTransactions: () => Promise<void>
  syncStatus: {
    inProgress: boolean
    lastSync: Date
    totalMarketplaces: number
    enabledMarketplaces: number
  } | null
}

export function useTransactions(): UseTransactionsResult {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null)
  const [syncStatus, setSyncStatus] = useState<UseTransactionsResult['syncStatus']>(null)

  // Convert TransactionData to Transaction format for UI compatibility
  const convertTransactionData = useCallback((transactionData: TransactionData[], settings: MarketplaceSettings[]): Transaction[] => {
    const enabledMarketplaces = settings
      .filter(setting => setting.visualizationEnabled)
      .map(setting => setting.id)

    return transactionData
      .filter(tx => enabledMarketplaces.includes(tx.marketplaceId))
      .map(tx => {
        const setting = settings.find(s => s.id === tx.marketplaceId)
        return {
          id: tx.id,
          type: tx.type,
          item: tx.item,
          amount: tx.amount,
          price: tx.price,
          site: setting?.name || tx.marketplaceId,
          marketplaceId: tx.marketplaceId,
          date: tx.date,
          status: tx.status
        }
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime()) // Sort by date descending
  }, [])

  // Load data
  const loadData = useCallback(async () => {
    try {
      const settings = getMarketplaceSettings()
      
      // Load stored transactions
      const transactionData = await transactionManager.getTransactions()
      const convertedTransactions = convertTransactionData(transactionData, settings)
      setTransactions(convertedTransactions)

      // Get sync status
      const status = await transactionManager.getSyncStatus()
      setSyncStatus(status)
      setLastSyncTime(status.lastSync)
      setIsSyncing(status.inProgress)
      
    } catch (error) {
      console.error('Error loading transactions:', error)
    }
  }, [convertTransactionData])

  // Refresh transactions
  const refreshTransactions = useCallback(async () => {
    setIsLoading(true)
    
    try {
      // Trigger sync of all enabled marketplaces
      const syncResult = await transactionManager.syncTransactions({ forceRefresh: true })
      
      // Reload data
      await loadData()

      // Log sync results for debugging
      if (syncResult.failedMarketplaces.length > 0) {
        console.warn('Some marketplaces failed to sync transactions:', JSON.stringify(syncResult.errors))
      }
      
    } catch (error) {
      console.error('Error refreshing transactions:', error)
    } finally {
      setIsLoading(false)
    }
  }, [loadData])

  // Initial load
  useEffect(() => {
    loadData()
  }, [loadData])

  // Poll for sync status updates
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const status = await transactionManager.getSyncStatus()
        if (status.inProgress !== isSyncing) {
          setIsSyncing(status.inProgress)
          setSyncStatus(status)
          
          // If sync just finished, reload data
          if (!status.inProgress && isSyncing) {
            await loadData()
          }
        }
      } catch (error) {
        console.error('Error checking transaction sync status:', error)
      }
    }, 2000) // Check every 2 seconds

    return () => clearInterval(interval)
  }, [isSyncing, loadData])

  return {
    transactions,
    isLoading,
    isSyncing,
    lastSyncTime,
    refreshTransactions,
    syncStatus
  }
}

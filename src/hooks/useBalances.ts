import { useState, useEffect, useCallback } from "react"
import { balanceManager } from "~src/services/BalanceManager"
import { getMarketplaceSettings } from "~src/config/defaults"
import { marketplaceIcons } from "~src/assets/marketplaces"
import type { BalanceData } from "~src/types/balance"
import type { Balance, MarketplaceSettings } from "~src/config/defaults"

interface UseBalancesResult {
  balances: Balance[]
  isLoading: boolean
  isSyncing: boolean
  lastSyncTime: Date | null
  refreshBalances: () => Promise<void>
  syncStatus: {
    inProgress: boolean
    lastSync: Date
    totalMarketplaces: number
    enabledMarketplaces: number
  } | null
}

export function useBalances(): UseBalancesResult {
  const [balances, setBalances] = useState<Balance[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null)
  const [syncStatus, setSyncStatus] = useState<UseBalancesResult['syncStatus']>(null)

  // Convert BalanceData to Balance format for UI compatibility
  const convertBalanceData = useCallback((balanceData: BalanceData[], settings: MarketplaceSettings[]): Balance[] => {
    const enabledSettings = settings.filter(setting => setting.visualizationEnabled)
    
    return enabledSettings.map(setting => {
      const data = balanceData.find(d => d.marketplaceId === setting.id)
      
      if (data) {
        // Has balance data
        return {
          site: setting.name,
          currency: data.currency,
          amount: data.amount,
          icon: marketplaceIcons[data.marketplaceId as keyof typeof marketplaceIcons] || setting.icon,
          marketplaceId: data.marketplaceId,
          hasData: true,
          status: data.status,
          error: data.error,
          pendingAmount: data.pendingAmount
        }
      } else {
        // No balance data - show placeholder
        return {
          site: setting.name,
          currency: 'USD', // Default currency
          amount: 0, // Will be displayed as '-'
          icon: marketplaceIcons[setting.id as keyof typeof marketplaceIcons] || setting.icon,
          marketplaceId: setting.id,
          hasData: false,
          status: 'loading' as const
        }
      }
    })
  }, [])

  // Load data
  const loadData = useCallback(async () => {
    try {
      const settings = getMarketplaceSettings()
      
      // Load stored balances
      const balanceData = await balanceManager.getBalances()
      const convertedBalances = convertBalanceData(balanceData, settings)
      setBalances(convertedBalances)

      // Get sync status
      const status = await balanceManager.getSyncStatus()
      setSyncStatus(status)
      setLastSyncTime(status.lastSync)
      setIsSyncing(status.inProgress)
      
    } catch (error) {
      console.error('Error loading balances:', error)
    }
  }, [convertBalanceData])

  // Refresh balances
  const refreshBalances = useCallback(async () => {
    setIsLoading(true)
    
    try {
      // Trigger sync of all enabled marketplaces
      const syncResult = await balanceManager.syncBalances({ forceRefresh: true })
      
      // Reload data
      await loadData()

      // Log sync results for debugging
      if (syncResult.failedMarketplaces.length > 0) {
        console.warn('Some marketplaces failed to sync:', JSON.stringify(syncResult.errors))
      }
      
    } catch (error) {
      console.error('Error refreshing balances:', error)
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
        const status = await balanceManager.getSyncStatus()
        if (status.inProgress !== isSyncing) {
          setIsSyncing(status.inProgress)
          setSyncStatus(status)
          
          // If sync just finished, reload data
          if (!status.inProgress && isSyncing) {
            await loadData()
          }
        }
      } catch (error) {
        console.error('Error checking sync status:', error)
      }
    }, 2000) // Check every 2 seconds

    return () => clearInterval(interval)
  }, [isSyncing, loadData])

  return {
    balances,
    isLoading,
    isSyncing,
    lastSyncTime,
    refreshBalances,
    syncStatus
  }
}

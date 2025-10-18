export interface BalanceData {
  marketplaceId: string
  currency: string
  amount: number
  lastUpdated: Date
  status: 'success' | 'error' | 'loading'
  error?: string
  pendingAmount?: number
}

export interface BalanceFetchResult {
  success: boolean
  data?: BalanceData
  error?: string
  timestamp: Date
}

export interface MarketplaceCredentials {
  apiKey?: string
  sessionCookie?: string
  userId?: string
  [key: string]: any
}

export interface MarketplaceBalanceService {
  fetchAppInfo(credentials: MarketplaceCredentials): Promise<BalanceFetchResult>
  validateCredentials(credentials: MarketplaceCredentials): Promise<boolean>
  getRequiredCredentials(): string[]
}

export interface BalanceStorageData {
  balances: Record<string, BalanceData>
  lastFullSync: Date
  syncInProgress: boolean
}

export interface BalanceSyncOptions {
  forceRefresh?: boolean
  marketplaceIds?: string[]
  timeout?: number
}

export interface BalanceSyncResult {
  success: boolean
  updatedMarketplaces: string[]
  failedMarketplaces: string[]
  errors: Record<string, string>
  timestamp: Date
}

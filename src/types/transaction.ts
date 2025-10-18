export interface TransactionData {
  id: string
  marketplaceId: string
  type: "buy" | "sell" | "deposit" | "withdrawal"
  item: string
  amount: number
  price: number
  currency: string
  date: Date
  status: "completed" | "pending" | "failed"
  lastUpdated: Date
  error?: string
}

export interface TransactionFetchResult {
  success: boolean
  data?: TransactionData[]
  error?: string
  timestamp: Date
}

export interface MarketplaceTransactionService {
  fetchTransactions(credentials: MarketplaceCredentials): Promise<TransactionFetchResult>
  validateCredentials(credentials: MarketplaceCredentials): Promise<boolean>
  getRequiredCredentials(): string[]
}

export interface TransactionStorageData {
  transactions: Record<string, TransactionData[]>
  lastFullSync: Date
  syncInProgress: boolean
}

export interface TransactionSyncOptions {
  forceRefresh?: boolean
  marketplaceIds?: string[]
  timeout?: number
  limit?: number
}

export interface TransactionSyncResult {
  success: boolean
  updatedMarketplaces: string[]
  failedMarketplaces: string[]
  errors: Record<string, string>
  timestamp: Date
  totalTransactions: number
}

// Re-export shared types
export type { MarketplaceCredentials } from "~src/types/balance"

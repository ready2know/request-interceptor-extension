import type { 
  MarketplaceBalanceService, 
  MarketplaceCredentials, 
  BalanceFetchResult 
} from "~src/types/balance"
import type { 
  MarketplaceTransactionService, 
  TransactionFetchResult, 
  TransactionData 
} from "~src/types/transaction"

export abstract class BaseMarketplaceService implements MarketplaceBalanceService, MarketplaceTransactionService {
  protected marketplaceId: string
  protected baseUrl: string
  protected timeout: number = 10000 // 10 seconds default timeout

  constructor(marketplaceId: string, baseUrl: string) {
    this.marketplaceId = marketplaceId
    this.baseUrl = baseUrl
  }

  abstract fetchAppInfo(credentials: MarketplaceCredentials): Promise<BalanceFetchResult>
  abstract fetchTransactions(credentials: MarketplaceCredentials): Promise<TransactionFetchResult>
  abstract validateCredentials(credentials: MarketplaceCredentials): Promise<boolean>
  abstract getRequiredCredentials(): string[]

  /**
   * Make HTTP request with timeout and error handling
   */
  protected async makeRequest(
    url: string, 
    options: RequestInit = {}, 
    timeoutMs: number = this.timeout
  ): Promise<Response> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          // 'User-Agent': 'TradeHub Extension',
          'Accept': 'application/json',
          ...options.headers
        }
      })

      clearTimeout(timeoutId)
      return response
    } catch (error) {
      clearTimeout(timeoutId)
      throw error
    }
  }

  /**
   * Parse numeric balance from string with fallback
   */
  protected parseBalance(value: any): number {
    if (typeof value === 'number') return value
    if (typeof value === 'string') {
      const parsed = parseFloat(value.replace(/[^\d.-]/g, ''))
      return isNaN(parsed) ? 0 : parsed
    }
    return 0
  }

  /**
   * Create successful balance result
   */
  protected createSuccessResult(amount: number, currency: string = 'USD', pendingAmount?: number): BalanceFetchResult {
    return {
      success: true,
      data: {
        marketplaceId: this.marketplaceId,
        currency,
        amount,
        lastUpdated: new Date(),
        status: 'success',
        pendingAmount
      },
      timestamp: new Date()
    }
  }

  /**
   * Create error balance result
   */
  protected createErrorResult(error: string): BalanceFetchResult {
    return {
      success: false,
      error,
      timestamp: new Date()
    }
  }

  /**
   * Create successful transaction result
   */
  protected createTransactionSuccessResult(transactions: TransactionData[]): TransactionFetchResult {
    return {
      success: true,
      data: transactions,
      timestamp: new Date()
    }
  }

  /**
   * Create error transaction result
   */
  protected createTransactionErrorResult(error: string): TransactionFetchResult {
    return {
      success: false,
      error,
      timestamp: new Date()
    }
  }

  /**
   * Validate required credentials are present
   */
  protected validateRequiredCredentials(credentials: MarketplaceCredentials): boolean {
    const required = this.getRequiredCredentials()
    return required.every(key => credentials[key] && credentials[key].toString().trim() !== '')
  }
}

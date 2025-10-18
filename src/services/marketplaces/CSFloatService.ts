import { BaseMarketplaceService } from "./BaseMarketplaceService"
import type { MarketplaceCredentials, BalanceFetchResult } from "~src/types/balance"
import type { TransactionFetchResult, TransactionData } from "~src/types/transaction"

export class CSFloatService extends BaseMarketplaceService {
  constructor() {
    super('csfloat', 'https://csfloat.com')
  }

  async fetchAppInfo(credentials: MarketplaceCredentials): Promise<BalanceFetchResult> {
    try {
      if (!this.validateRequiredCredentials(credentials)) {
        return this.createErrorResult('Missing required credentials: apiKey')
      }

      // CSFloat API endpoint for user balance
      const url = `${this.baseUrl}/api/v1/me`
      
      const response = await this.makeRequest(url, {
        method: 'GET',
        headers: {
        }
      })

      if (!response.ok) {
        return this.createErrorResult(`CSFloat API error: ${response.status}`)
      }

      const data = await response.json()
      
      if (data && data.user) {
        const pendingBalance = typeof data.user.pending_balance === 'number' ? data.user.pending_balance : undefined
        return this.createSuccessResult(data.user.balance / 100, 'USD', pendingBalance / 100)
      }

      return this.createErrorResult('Invalid response format from CSFloat API')
      
    } catch (error) {
      return this.createErrorResult(`CSFloat balance fetch failed: ${error.message}`)
    }
  }

  async fetchTransactions(credentials: MarketplaceCredentials): Promise<TransactionFetchResult> {
    try {
      if (!this.validateRequiredCredentials(credentials)) {
        return this.createTransactionErrorResult('Missing required credentials: apiKey')
      }

      // CSFloat API endpoint for user transactions
      const url = `${this.baseUrl}/api/v1/me/trades`
      
      const response = await this.makeRequest(url, {
        method: 'GET',
        headers: {
          // 'Authorization': `Bearer ${credentials.apiKey}`
        }
      })

      if (!response.ok) {
        return this.createTransactionErrorResult(`CSFloat API error: ${response.status}`)
      }

      const data = await response.json()
      
      if (data && Array.isArray(data.trades)) {
        const transactions: TransactionData[] = data.trades.map((trade: any) => ({
          id: `csfloat_${trade.id}`,
          marketplaceId: 'csfloat',
          type: trade.type === 'buy' ? 'buy' : 'sell' as const,
          item: trade.item_name || 'Unknown Item',
          amount: 1,
          price: trade.price ? trade.price / 100 : 0, // Convert from cents
          currency: 'USD',
          date: new Date(trade.created_at || Date.now()),
          status: trade.status === 'completed' ? 'completed' : 'pending' as const,
          lastUpdated: new Date()
        }))

        return this.createTransactionSuccessResult(transactions)
      }

      return this.createTransactionSuccessResult([]) // No transactions available
      
    } catch (error) {
      return this.createTransactionErrorResult(`CSFloat transaction fetch failed: ${error.message}`)
    }
  }

  async validateCredentials(credentials: MarketplaceCredentials): Promise<boolean> {
    return true;
    try {
      const response = await this.makeRequest(`${this.baseUrl}/api/v1/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${credentials.apiKey}`
        }
      })
      
      return response.ok
    } catch {
      return false
    }
  }

  getRequiredCredentials(): string[] {
    return []
  }
}

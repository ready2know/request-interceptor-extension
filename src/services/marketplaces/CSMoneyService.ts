import type {
  BalanceFetchResult,
  MarketplaceCredentials
} from "~src/types/balance"
import type { TransactionFetchResult, TransactionData } from "~src/types/transaction"

import { BaseMarketplaceService } from "./BaseMarketplaceService"

export class CSMoneyMarketService extends BaseMarketplaceService {
  constructor() {
    super("csmoney_market", "https://cs.money")
  }

  async fetchAppInfo(
    credentials: MarketplaceCredentials
  ): Promise<BalanceFetchResult> {
    console.log("Fetching CSMoney Market balance...")
    try {
      // CSMoney API endpoint for user info
      const url = `${this.baseUrl}/market/buy`

      const response = await this.makeRequest(url, {
        method: "GET"
      })

      if (!response.ok) {
        return this.createErrorResult(`CSMoney API error: ${response.status}`)
      }

      const html = await response.text()

      // Parse HTML to find the script tag with id "__app-params"
      const scriptMatch = html.match(
        /<script id="__app-params"[^>]*>(.*?)<\/script>/s
      )

      if (!scriptMatch || !scriptMatch[1]) {
        return this.createErrorResult(
          "Could not find __app-params script in response"
        )
      }

      try {
        const data = JSON.parse(scriptMatch[1].trim())

        if (data && data.userInfo) {
          console.log("CSMoney Market balance:", data.userInfo)
          return this.createSuccessResult(data.userInfo.marketBalance.balance, "USD")
        }

        return this.createErrorResult("Balance not found in parsed JSON data")
      } catch (parseError) {
        return this.createErrorResult(
          `Failed to parse JSON from __app-params: ${parseError.message}`
        )
      }
    } catch (error) {
      return this.createErrorResult(
        `CSMoney balance fetch failed: ${error.message}`
      )
    }
  }

  async fetchTransactions(credentials: MarketplaceCredentials): Promise<TransactionFetchResult> {
    try {
      // CSMoney Market transactions endpoint
      const url = `${this.baseUrl}/api/v2/market/user/history`
      
      const response = await this.makeRequest(url, {
        method: 'GET'
      })

      if (!response.ok) {
        return this.createTransactionErrorResult(`CSMoney API error: ${response.status}`)
      }

      const data = await response.json()
      
      if (data && Array.isArray(data.items)) {
        const transactions: TransactionData[] = data.items.map((item: any) => ({
          id: `csmoney_market_${item.id}`,
          marketplaceId: 'csmoney_market',
          type: item.type === 'buy' ? 'buy' : 'sell' as const,
          item: item.full_name || 'Unknown Item',
          amount: 1,
          price: item.price ? parseFloat(item.price) : 0,
          currency: 'USD',
          date: new Date(item.created_at || Date.now()),
          status: item.status === 'completed' ? 'completed' : 'pending' as const,
          lastUpdated: new Date()
        }))

        return this.createTransactionSuccessResult(transactions)
      }

      return this.createTransactionSuccessResult([]) // No transactions available
      
    } catch (error) {
      return this.createTransactionErrorResult(`CSMoney Market transaction fetch failed: ${error.message}`)
    }
  }

  async validateCredentials(
    credentials: MarketplaceCredentials
  ): Promise<boolean> {
    return true
  }

  getRequiredCredentials(): string[] {
    return ["apiKey"]
  }
}

export class CSMoneyTradeService extends BaseMarketplaceService {
  constructor() {
    super("csmoney_trade", "https://cs.money")
  }

  async fetchAppInfo(
    credentials: MarketplaceCredentials
  ): Promise<BalanceFetchResult> {
    console.log('Fetching CSMoney Market balance...')
    try {
      // CSMoney API endpoint for user info
      const url = `${this.baseUrl}/market/buy`
      
      const response = await this.makeRequest(url, {
        method: 'GET'
      })

      if (!response.ok) {
        return this.createErrorResult(`CSMoney API error: ${response.status}`)
      }

      const html = await response.text()
      
      // Parse HTML to find the script tag with id "__app-params"
      const scriptMatch = html.match(/<script id="__app-params"[^>]*>(.*?)<\/script>/s)
      
      if (!scriptMatch || !scriptMatch[1]) {
        return this.createErrorResult('Could not find __app-params script in response')
      }
      
      try {
        const data = JSON.parse(scriptMatch[1].trim())
        
        if (data && data.userInfo) {
          console.log('CSMoney Market balance:', data.userInfo)
          return this.createSuccessResult(data.userInfo.tradeBalance, 'USD')
        }
        
        return this.createErrorResult('Balance not found in parsed JSON data')
      } catch (parseError) {
        return this.createErrorResult(`Failed to parse JSON from __app-params: ${parseError.message}`)
      }
      
    } catch (error) {
      return this.createErrorResult(`CSMoney balance fetch failed: ${error.message}`)
    }
  }

  async fetchTransactions(credentials: MarketplaceCredentials): Promise<TransactionFetchResult> {
    try {
      // CSMoney Trade transactions endpoint
      const url = `${this.baseUrl}/api/v2/trade/history`
      
      const response = await this.makeRequest(url, {
        method: 'GET'
      })

      if (!response.ok) {
        return this.createTransactionErrorResult(`CSMoney API error: ${response.status}`)
      }

      const data = await response.json()
      
      if (data && Array.isArray(data.trades)) {
        const transactions: TransactionData[] = data.trades.map((trade: any) => ({
          id: `csmoney_trade_${trade.id}`,
          marketplaceId: 'csmoney_trade',
          type: trade.type === 'give' ? 'sell' : 'buy' as const,
          item: trade.give_items?.[0]?.full_name || trade.get_items?.[0]?.full_name || 'Unknown Item',
          amount: 1,
          price: trade.overpay ? parseFloat(trade.overpay) : 0,
          currency: 'USD',
          date: new Date(trade.created_at || Date.now()),
          status: trade.status === 'completed' ? 'completed' : 'pending' as const,
          lastUpdated: new Date()
        }))

        return this.createTransactionSuccessResult(transactions)
      }

      return this.createTransactionSuccessResult([]) // No transactions available
      
    } catch (error) {
      return this.createTransactionErrorResult(`CSMoney Trade transaction fetch failed: ${error.message}`)
    }
  }

  async validateCredentials(
    credentials: MarketplaceCredentials
  ): Promise<boolean> {
    return true;
    try {
      const response = await this.makeRequest(
        `${this.baseUrl}/api/v2/trade/balance`,
        {
          method: "HEAD",
          headers: {
            Cookie: `session=${credentials.sessionCookie}`
          }
        }
      )

      return response.ok
    } catch {
      return false
    }
  }

  getRequiredCredentials(): string[] {
    return ["sessionCookie"]
  }
}

import { sendToBackground } from "@plasmohq/messaging"
import { BaseMarketplaceService } from "./BaseMarketplaceService"
import type { MarketplaceCredentials, BalanceFetchResult } from "~src/types/balance"
import type { TransactionFetchResult, TransactionData } from "~src/types/transaction"
import type { FetchBalanceRequest, FetchBalanceResponse } from "~src/background/messages/fetch-balance"

export class Buff163Service extends BaseMarketplaceService {
  constructor() {
    super('buff163', 'https://buff.163.com')
  }

  async fetchAppInfo(credentials: MarketplaceCredentials): Promise<BalanceFetchResult> {
    try {
      if (!this.validateRequiredCredentials(credentials)) {
        return this.createErrorResult('Missing required credentials: sessionCookie')
      }

      // Buff163 balance endpoint
      const url = `${this.baseUrl}/api/asset/get_brief_asset/?_=${Date.now()}`
      console.log('Buff163 balance endpoint:', url)
      
      const request: FetchBalanceRequest = {
        url,
        credentials: 'include',
        headers: {
          // 'Cookie': `session=${credentials.sessionCookie}`,
          // 'Referer': this.baseUrl
        }
      }

      console.log('🔄 Sending message to background with request:', request)
      
      const response = await sendToBackground<FetchBalanceRequest, FetchBalanceResponse>({
        name: "fetch-balance",
        body: request
      })
      
      console.log('🔄 Received response from background:', response)

      if (!response.success) {
        return this.createErrorResult(`Buff163 API error: ${response.error}`)
      }

      const data = response.data
      
      if (data && data.data) {

        const pendingBalanceRaw = data.data.pending_divide_amount_enable
        const pendingBalance = pendingBalanceRaw ? parseFloat(pendingBalanceRaw) : 0

        const balanceRaw = data.data.cash_amount
        const balance = balanceRaw ? parseFloat(balanceRaw) : 0

        return this.createSuccessResult(balance, 'CNY', pendingBalance)
      }

      return this.createErrorResult('Invalid response format from Buff163 API')
      
    } catch (error) {
      return this.createErrorResult(`Buff163 balance fetch failed: ${error.message}`)
    }
  }

  async fetchTransactions(credentials: MarketplaceCredentials): Promise<TransactionFetchResult> {
    try {
      if (!this.validateRequiredCredentials(credentials)) {
        return this.createTransactionErrorResult('Missing required credentials: sessionCookie')
      }

      // Buff163 transactions endpoint
      const url = `${this.baseUrl}/api/market/buy_order/history`
      
      const request: FetchBalanceRequest = {
        url,
        credentials: 'include',
        headers: {
          // 'Cookie': `session=${credentials.sessionCookie}`,
          // 'Referer': this.baseUrl
        }
      }

      const response = await sendToBackground<FetchBalanceRequest, FetchBalanceResponse>({
        name: "fetch-balance",
        body: request
      })
      
      if (!response.success) {
        return this.createTransactionErrorResult(`Buff163 API error: ${response.error}`)
      }

      const data = response.data
      
      if (data && data.data && Array.isArray(data.data.items)) {
        const transactions: TransactionData[] = data.data.items.map((item: any) => ({
          id: `buff163_${item.id}`,
          marketplaceId: 'buff163',
          type: 'buy' as const,
          item: item.goods_name || 'Unknown Item',
          amount: item.num || 1,
          price: item.price ? parseFloat(item.price) : 0,
          currency: 'CNY',
          date: new Date(item.created_at || Date.now()),
          status: item.state === 1 ? 'completed' : 'pending' as const,
          lastUpdated: new Date()
        }))

        return this.createTransactionSuccessResult(transactions)
      }

      return this.createTransactionSuccessResult([]) // No transactions available
      
    } catch (error) {
      return this.createTransactionErrorResult(`Buff163 transaction fetch failed: ${error.message}`)
    }
  }

  async validateCredentials(credentials: MarketplaceCredentials): Promise<boolean> {
    try {
      const request: FetchBalanceRequest = {
        url: `${this.baseUrl}/api/market/user_profile`,
        method: 'HEAD',
        headers: {
          'Cookie': `session=${credentials.sessionCookie}`
        }
      }

      const response = await sendToBackground<FetchBalanceRequest, FetchBalanceResponse>({
        name: "fetch-balance",
        body: request
      })
      
      return response.success && response.status !== 401
    } catch {
      return false
    }
  }

  getRequiredCredentials(): string[] {
    return []
  }
}

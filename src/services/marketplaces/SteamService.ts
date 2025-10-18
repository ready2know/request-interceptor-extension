import type {
  BalanceFetchResult,
  MarketplaceCredentials
} from "~src/types/balance"
import type { TransactionFetchResult, TransactionData } from "~src/types/transaction"

import { currenciesMap } from "~src/config/enums"

import { BaseMarketplaceService } from "./BaseMarketplaceService"

function parseBalance(value: string): { balance: number; currency: string; pendingBalance?: number } {
  let currency = "USD"
  let balance = 0
  let pendingBalance = 0
  let pendingBalancePart = "0"


  value = value.trim().replace(" ", "").replace(",", ".")
  const pendingBalanceMatch = value.match(
    /<span class="tooltip" data-tooltip-html="Some funds are pending. This typically occurs after a purchase you made has been refunded. These Steam Wallet funds are currently unusable.<br><br>\(available in 1-2 days\)">Pending: (.*?)<\/span>/s
  )

  if (pendingBalanceMatch) {
    pendingBalancePart = pendingBalanceMatch[1].trim().replace(" ", "").replace(",", ".")
  }

  for (const [currencySign, currencyName] of Object.entries(currenciesMap) as [
    string,
    string
  ][]) {
    if (value.includes(currencySign)) {
      currency = currencyName
      balance = parseFloat(value.replace(currencySign, ""))
      pendingBalance = parseFloat(pendingBalancePart.replace(currencySign, ""))
      break
    }
  }

  return { balance, currency, pendingBalance }
}

export class SteamService extends BaseMarketplaceService {
  constructor() {
    super("steam", "https://steamcommunity.com")
  }

  async fetchAppInfo(
    credentials: MarketplaceCredentials
  ): Promise<BalanceFetchResult> {
    try {
      if (!this.validateRequiredCredentials(credentials)) {
        return this.createErrorResult("Missing required credentials: sessionid")
      }

      // Steam wallet balance endpoint (requires authentication)
      const url = `${this.baseUrl}/my`

      const response = await this.makeRequest(url, {
        method: "GET",
        credentials: "include",
        headers: {
          // 'Cookie': `sessionid=${credentials.sessionCookie}`
        }
      })

      if (!response.ok) {
        return this.createErrorResult(`Steam API error: ${response.status}`)
      }

      const html = await response.text()

      // Parse HTML to find the script tag with id "__app-params"
      const walletMatch = html.match(
        /<a class="global_action_link" id="header_wallet_balance"[^>]*>(.*?)<\/a>/s
      )

      if (walletMatch) {
        const { balance, currency, pendingBalance } = parseBalance(walletMatch[1])

        console.log("Steam balance:", balance, currency)

        // TODO: add handling for pending balanceParse pending balance (market listings, etc.)
        // const pendingMatch = html.match(
        //   /pending_wallet_balance["\s]*:\s*([0-9]+)/i
        // )

        return this.createSuccessResult(balance, currency, pendingBalance)
      }

      return this.createErrorResult("Could not parse Steam wallet balance")
    } catch (error) {
      return this.createErrorResult(
        `Steam balance fetch failed: ${error.message}`
      )
    }
  }

  async fetchTransactions(credentials: MarketplaceCredentials): Promise<TransactionFetchResult> {
    try {
      if (!this.validateRequiredCredentials(credentials)) {
        return this.createTransactionErrorResult('Missing required credentials: sessionid')
      }

      // Steam market history endpoint
      const url = `${this.baseUrl}/market/myhistory/`
      
      const response = await this.makeRequest(url, {
        method: 'GET',
        credentials: 'include',
        headers: {
          // 'Cookie': `sessionid=${credentials.sessionCookie}`
        }
      })

      if (!response.ok) {
        return this.createTransactionErrorResult(`Steam API error: ${response.status}`)
      }

      const html = await response.text()
      
      // Parse HTML to extract transaction data
      // Steam market history is usually in JavaScript data structures
      const dataMatch = html.match(/g_rgAssets\s*=\s*({.*?});/s)
      
      if (dataMatch) {
        try {
          const assetsData = JSON.parse(dataMatch[1])
          const transactions: TransactionData[] = []
          
          // Extract transaction information from assets data
          Object.values(assetsData).forEach((appData: any) => {
            Object.values(appData).forEach((contextData: any) => {
              Object.values(contextData).forEach((item: any) => {
                transactions.push({
                  id: `steam_${item.id}`,
                  marketplaceId: 'steam',
                  type: 'sell' as const, // Steam market history is usually sales
                  item: item.name || 'Unknown Item',
                  amount: 1,
                  price: 0, // Would need to parse from market history tables
                  currency: 'USD',
                  date: new Date(), // Would need to parse from HTML
                  status: 'completed' as const,
                  lastUpdated: new Date()
                })
              })
            })
          })

          return this.createTransactionSuccessResult(transactions)
        } catch (parseError) {
          return this.createTransactionErrorResult(`Failed to parse Steam market data: ${parseError.message}`)
        }
      }

      return this.createTransactionSuccessResult([]) // No transactions available
      
    } catch (error) {
      return this.createTransactionErrorResult(`Steam transaction fetch failed: ${error.message}`)
    }
  }

  async validateCredentials(
    credentials: MarketplaceCredentials
  ): Promise<boolean> {
    return true
    try {
      const response = await this.makeRequest(`${this.baseUrl}/market/`, {
        method: "HEAD",
        headers: {
          Cookie: `sessionid=${credentials.sessionCookie}`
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

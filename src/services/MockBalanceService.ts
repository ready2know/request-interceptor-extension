import { balanceStorage } from "./storage/balanceStorage"
import type { BalanceData } from "~src/types/balance"

/**
 * Mock service for testing balance functionality with realistic data
 */
export class MockBalanceService {
  
  /**
   * Generate mock balance data for all marketplaces
   */
  private generateMockBalances(): Record<string, BalanceData> {
    const now = new Date()
    
    return {
      steam: {
        marketplaceId: 'steam',
        currency: 'USD',
        amount: 125.50 + (Math.random() * 20 - 10), // Add some variation
        lastUpdated: now,
        status: 'success',
        pendingAmount: 45.20 + (Math.random() * 10 - 5)
      },
      csfloat: {
        marketplaceId: 'csfloat',
        currency: 'USD',
        amount: 89.25 + (Math.random() * 15 - 7.5),
        lastUpdated: now,
        status: 'success',
        pendingAmount: 23.80 + (Math.random() * 8 - 4)
      },
      buff163: {
        marketplaceId: 'buff163',
        currency: 'CNY',
        amount: 560.80 + (Math.random() * 50 - 25),
        lastUpdated: now,
        status: 'success',
        pendingAmount: 150.00 + (Math.random() * 30 - 15)
      },
      csmoney_market: {
        marketplaceId: 'csmoney_market',
        currency: 'USD',
        amount: 45.75 + (Math.random() * 12 - 6),
        lastUpdated: now,
        status: 'success'
      },
      csmoney_trade: {
        marketplaceId: 'csmoney_trade',
        currency: 'USD',
        amount: 67.30 + (Math.random() * 18 - 9),
        lastUpdated: now,
        status: 'success'
      }
    }
  }

  /**
   * Generate mock error data for testing error states
   */
  private generateMockErrors(): Record<string, BalanceData> {
    const now = new Date()
    
    return {
      steam: {
        marketplaceId: 'steam',
        currency: 'USD',
        amount: 0,
        lastUpdated: now,
        status: 'error',
        error: 'Invalid session cookie'
      },
      csfloat: {
        marketplaceId: 'csfloat',
        currency: 'USD',
        amount: 0,
        lastUpdated: now,
        status: 'error',
        error: 'API key expired'
      },
      buff163: {
        marketplaceId: 'buff163',
        currency: 'CNY',
        amount: 0,
        lastUpdated: now,
        status: 'error',
        error: 'Connection timeout'
      }
    }
  }

  /**
   * Generate partial mock data (some marketplaces missing)
   */
  private generatePartialMockData(): Record<string, BalanceData> {
    const now = new Date()
    
    return {
      steam: {
        marketplaceId: 'steam',
        currency: 'USD',
        amount: 125.50,
        lastUpdated: now,
        status: 'success',
        pendingAmount: 45.20
      },
      buff163: {
        marketplaceId: 'buff163',
        currency: 'CNY',
        amount: 560.80,
        lastUpdated: now,
        status: 'success',
        pendingAmount: 150.00
      }
      // csfloat and csmoney missing - will show as "-"
    }
  }

  /**
   * Populate storage with successful mock data
   */
  async populateSuccessData(): Promise<void> {
    const mockBalances = this.generateMockBalances()
    await balanceStorage.updateMultipleBalances(mockBalances)
    console.log('✅ Mock balance data populated (success scenario)')
  }

  /**
   * Populate storage with error mock data
   */
  async populateErrorData(): Promise<void> {
    const mockErrors = this.generateMockErrors()
    await balanceStorage.updateMultipleBalances(mockErrors)
    console.log('❌ Mock balance data populated (error scenario)')
  }

  /**
   * Populate storage with partial mock data
   */
  async populatePartialData(): Promise<void> {
    const partialData = this.generatePartialMockData()
    await balanceStorage.updateMultipleBalances(partialData)
    console.log('⚠️ Mock balance data populated (partial scenario)')
  }

  /**
   * Populate with mixed scenario (some success, some errors, some missing)
   */
  async populateMixedData(): Promise<void> {
    const now = new Date()
    
    const mixedData: Record<string, BalanceData> = {
      steam: {
        marketplaceId: 'steam',
        currency: 'USD',
        amount: 125.50,
        lastUpdated: now,
        status: 'success',
        pendingAmount: 45.20
      },
      csfloat: {
        marketplaceId: 'csfloat',
        currency: 'USD',
        amount: 0,
        lastUpdated: now,
        status: 'error',
        error: 'API rate limit exceeded'
      },
      buff163: {
        marketplaceId: 'buff163',
        currency: 'CNY',
        amount: 560.80,
        lastUpdated: now,
        status: 'success',
        pendingAmount: 150.00
      }
      // csmoney marketplaces missing - will show as "-"
    }
    
    await balanceStorage.updateMultipleBalances(mixedData)
    console.log('🔀 Mock balance data populated (mixed scenario)')
  }

  /**
   * Clear all balance data
   */
  async clearData(): Promise<void> {
    await balanceStorage.clearAllBalances()
    console.log('🗑️ All balance data cleared')
  }

  /**
   * Simulate real-time updates (for testing dynamic updates)
   */
  async simulateRealTimeUpdates(intervalMs: number = 5000): Promise<() => void> {
    const interval = setInterval(async () => {
      const mockBalances = this.generateMockBalances()
      await balanceStorage.updateMultipleBalances(mockBalances)
      console.log('🔄 Balance data updated (real-time simulation)')
    }, intervalMs)

    // Return cleanup function
    return () => {
      clearInterval(interval)
      console.log('⏹️ Real-time simulation stopped')
    }
  }

  /**
   * Generate test scenario with zero balances but with pending amounts
   */
  async populateZeroBalanceWithPending(): Promise<void> {
    const now = new Date()
    
    const zeroBalanceData: Record<string, BalanceData> = {
      steam: {
        marketplaceId: 'steam',
        currency: 'USD',
        amount: 0,
        lastUpdated: now,
        status: 'success',
        pendingAmount: 123.45
      },
      csfloat: {
        marketplaceId: 'csfloat',
        currency: 'USD',
        amount: 0,
        lastUpdated: now,
        status: 'success',
        pendingAmount: 67.89
      },
      buff163: {
        marketplaceId: 'buff163',
        currency: 'CNY',
        amount: 0,
        lastUpdated: now,
        status: 'success',
        pendingAmount: 234.56
      }
    }
    
    await balanceStorage.updateMultipleBalances(zeroBalanceData)
    console.log('0️⃣ Mock data populated (zero balance with pending)')
  }
}

// Singleton instance
export const mockBalanceService = new MockBalanceService()

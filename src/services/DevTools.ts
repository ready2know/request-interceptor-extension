import { mockBalanceService } from "./MockBalanceService"
import { balanceManager } from "./BalanceManager"
import { balanceStorage } from "./storage/balanceStorage"

/**
 * Dev tools for testing balance functionality
 */
export class DevTools {
  
  /**
   * Print all available testing commands
   */
  help(): void {
    console.log(`
🛠️  Trade Hub Dev Tools - Balance Testing Commands

📊 Mock Data Population:
  devTools.mock.success()          - Load successful balance data
  devTools.mock.errors()           - Load error scenarios
  devTools.mock.partial()          - Load partial data (some missing)
  devTools.mock.mixed()            - Load mixed scenario
  devTools.mock.zeroPending()      - Load zero balance with pending amounts
  devTools.mock.clear()            - Clear all balance data

🔄 Real-time Testing:
  devTools.mock.startUpdates()     - Start real-time balance updates
  devTools.mock.stopUpdates()      - Stop real-time updates

📋 Data Inspection:
  devTools.inspect.balances()      - Show current stored balances
  devTools.inspect.status()        - Show sync status
  devTools.inspect.storage()       - Show raw storage data

🎯 Balance Operations:
  devTools.sync.all()              - Sync all marketplaces
  devTools.sync.single('steam')    - Sync specific marketplace
  devTools.sync.force()            - Force refresh all

🧪 Test Scenarios:
  devTools.test.allScenarios()     - Run through all test scenarios
  devTools.test.stressTest()       - Run stress test with rapid updates
`)
  }

  /**
   * Mock data operations
   */
  mock = {
    success: () => mockBalanceService.populateSuccessData(),
    errors: () => mockBalanceService.populateErrorData(),
    partial: () => mockBalanceService.populatePartialData(),
    mixed: () => mockBalanceService.populateMixedData(),
    zeroPending: () => mockBalanceService.populateZeroBalanceWithPending(),
    clear: () => mockBalanceService.clearData(),
    
    // Real-time updates
    updateInterval: null as ReturnType<typeof mockBalanceService.simulateRealTimeUpdates> | null,
    
    async startUpdates(intervalMs: number = 3000) {
      if (this.updateInterval) {
        console.log('⚠️ Updates already running. Stop first with devTools.mock.stopUpdates()')
        return
      }
      this.updateInterval = await mockBalanceService.simulateRealTimeUpdates(intervalMs)
      console.log(`🔄 Started real-time updates (every ${intervalMs}ms)`)
    },
    
    stopUpdates() {
      if (this.updateInterval) {
        this.updateInterval()
        this.updateInterval = null
        console.log('⏹️ Stopped real-time updates')
      } else {
        console.log('⚠️ No updates running')
      }
    }
  }

  /**
   * Data inspection operations
   */
  inspect = {
    async balances() {
      const balances = await balanceStorage.getFormattedBalances()
      console.table(balances)
      return balances
    },
    
    async status() {
      const status = await balanceManager.getSyncStatus()
      console.log('🔍 Sync Status:', status)
      return status
    },
    
    async storage() {
      const data = await balanceStorage.getBalances()
      console.log('💾 Raw Storage Data:', data)
      return data
    }
  }

  /**
   * Sync operations
   */
  sync = {
    async all() {
      console.log('🔄 Syncing all marketplaces...')
      const result = await balanceManager.syncBalances({ forceRefresh: true })
      console.log('✅ Sync result:', result)
      return result
    },
    
    async single(marketplaceId: string) {
      console.log(`🔄 Syncing ${marketplaceId}...`)
      const result = await balanceManager.refreshMarketplaceBalance(marketplaceId)
      console.log(`✅ ${marketplaceId} sync result:`, result)
      return result
    },
    
    async force() {
      console.log('🔄 Force syncing all marketplaces...')
      await mockBalanceService.clearData()
      const result = await balanceManager.syncBalances({ forceRefresh: true })
      console.log('✅ Force sync result:', result)
      return result
    }
  }

  /**
   * Test scenarios
   */
  test = {
    async allScenarios() {
      console.log('🧪 Running all test scenarios...')
      
      const scenarios = [
        { name: 'Success', fn: () => this.mock.success() },
        { name: 'Errors', fn: () => this.mock.errors() },
        { name: 'Partial', fn: () => this.mock.partial() },
        { name: 'Mixed', fn: () => this.mock.mixed() },
        { name: 'Zero with Pending', fn: () => this.mock.zeroPending() }
      ]
      
      for (const scenario of scenarios) {
        console.log(`\n🎯 Testing: ${scenario.name}`)
        await scenario.fn()
        await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2s between scenarios
      }
      
      console.log('\n✅ All scenarios completed')
    },
    
    async stressTest() {
      console.log('💪 Running stress test...')
      
      for (let i = 0; i < 10; i++) {
        await mockBalanceService.populateSuccessData()
        await new Promise(resolve => setTimeout(resolve, 500))
        console.log(`🔄 Stress test iteration ${i + 1}/10`)
      }
      
      console.log('✅ Stress test completed')
    }
  }
}

// Create and export singleton
export const devTools = new DevTools()

// Auto-expose to global scope in development
if (process.env.NODE_ENV === 'development') {
  ;(globalThis as any).devTools = devTools
  console.log('🛠️ Dev tools available globally. Type "devTools.help()" for commands.')
}

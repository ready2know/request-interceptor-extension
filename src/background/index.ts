import { onExtensionInstallBackground, checkAndInitializeBackground } from "~src/config/backgroundInit"
import { mockBalanceService } from "~src/services/MockBalanceService"
import { devTools } from "~src/services/DevTools"

// Import message handlers to register them
import "./messages/fetch-balance"

export {}

console.log(
  "Live now; make now always the most precious time. Now will never come again."
)

// Expose dev tools to global scope for testing
declare global {
  interface Window {
    mockBalanceService: typeof mockBalanceService
    devTools: typeof devTools
  }
}

// Make testing tools available globally for console testing
;(globalThis as any).mockBalanceService = mockBalanceService
;(globalThis as any).devTools = devTools

// Initialize extension on install/startup
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    console.log('🆕 Trade Hub: Extension installed')
    await onExtensionInstallBackground()
    
    // Populate with some initial mock data for testing
    await mockBalanceService.populateSuccessData()
    console.log('🎯 Initial mock balance data loaded for testing')
  } else if (details.reason === 'update') {
    console.log('🔄 Trade Hub: Extension updated')
    await checkAndInitializeBackground()
  }
})

// Initialize on startup
chrome.runtime.onStartup.addListener(async () => {
  console.log('🔄 Trade Hub: Extension started')
  await checkAndInitializeBackground()
})
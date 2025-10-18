import { initializeExtensionDefaults } from "./defaults"

/**
 * Extension installation and initialization handler
 * This file handles the first-time setup when the extension is installed
 */

// Initialize extension on install
export function onExtensionInstall(): void {
  console.log("🚀 Trade Hub: Initializing extension defaults...")
  
  try {
    // Initialize all default configurations
    initializeExtensionDefaults()
    
    console.log("✅ Trade Hub: Extension initialized successfully with default configurations")
    
    // Set a flag to indicate extension has been initialized
    localStorage.setItem("trade-hub-initialized", JSON.stringify({
      timestamp: new Date().toISOString(),
      version: "1.0.0"
    }))
    
  } catch (error) {
    console.error("❌ Trade Hub: Failed to initialize extension defaults:", error)
  }
}

// Check if extension needs initialization
export function checkAndInitialize(): void {
  const isInitialized = localStorage.getItem("trade-hub-initialized")
  
  if (!isInitialized) {
    onExtensionInstall()
  }
}

// Export for background script usage
if (typeof globalThis !== 'undefined') {
  (globalThis as any).tradeHubInit = {
    onExtensionInstall,
    checkAndInitialize
  }
}

import { Storage } from "@plasmohq/storage"
import { 
  DEFAULT_MARKETPLACE_SETTINGS, 
  DEFAULT_CURRENCY_EXCHANGE_SETTINGS, 
  DEFAULT_BOOKMARKS, 
  STORAGE_KEYS 
} from "./defaults"

/**
 * Background script initialization that uses chrome.storage instead of localStorage
 */

const storage = new Storage()

export async function initializeExtensionDefaultsBackground(): Promise<void> {
  console.log("🚀 Trade Hub: Initializing extension defaults in background...")
  
  try {
    // Check and initialize marketplace settings
    const existingMarketplaceSettings = await storage.get(STORAGE_KEYS.MARKETPLACE_SETTINGS)
    if (!existingMarketplaceSettings) {
      await storage.set(STORAGE_KEYS.MARKETPLACE_SETTINGS, DEFAULT_MARKETPLACE_SETTINGS)
      console.log("✅ Initialized marketplace settings")
    }

    // Check and initialize currency settings
    const existingCurrencySettings = await storage.get(STORAGE_KEYS.CURRENCY_SETTINGS)
    if (!existingCurrencySettings) {
      await storage.set(STORAGE_KEYS.CURRENCY_SETTINGS, DEFAULT_CURRENCY_EXCHANGE_SETTINGS)
      console.log("✅ Initialized currency settings")
    }

    // Check and initialize bookmarks
    const existingBookmarks = await storage.get(STORAGE_KEYS.BOOKMARKS)
    if (!existingBookmarks) {
      await storage.set(STORAGE_KEYS.BOOKMARKS, DEFAULT_BOOKMARKS)
      console.log("✅ Initialized bookmarks")
    }

    // Check and initialize API keys
    const existingApiKeys = await storage.get(STORAGE_KEYS.API_KEYS)
    if (!existingApiKeys) {
      await storage.set(STORAGE_KEYS.API_KEYS, {})
      console.log("✅ Initialized API keys")
    }

    // Set initialization flag
    await storage.set("trade-hub-initialized", {
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      context: "background"
    })

    console.log("✅ Trade Hub: Background initialization completed successfully")
    
  } catch (error) {
    console.error("❌ Trade Hub: Failed to initialize background defaults:", error)
    throw error
  }
}

export async function checkAndInitializeBackground(): Promise<void> {
  try {
    const isInitialized = await storage.get("trade-hub-initialized")
    
    if (!isInitialized) {
      await initializeExtensionDefaultsBackground()
    } else {
      console.log("✅ Trade Hub: Already initialized, context:", isInitialized.context || "unknown")
    }
  } catch (error) {
    console.error("❌ Trade Hub: Failed to check initialization status:", error)
    // Try to initialize anyway
    await initializeExtensionDefaultsBackground()
  }
}

export async function onExtensionInstallBackground(): Promise<void> {
  await initializeExtensionDefaultsBackground()
}

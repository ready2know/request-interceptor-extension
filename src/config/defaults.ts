import { marketplaceIcons } from "~src/assets/marketplaces"

// === Type Definitions ===

export interface MarketplaceSettings {
  id: string
  name: string
  icon: string
  url: string
  syncEnabled: boolean
  visualizationEnabled: boolean
}

export interface ApiKeySettings {
  [marketplaceId: string]: {
    apiKey: string
    isValid?: boolean
    lastTested?: Date
  }
}

export interface CurrencyExchangeSettings {
  id: string
  name: string
  code: string
  icon: string
  category: "fiat" | "crypto" | "regional"
  enabled: boolean
}

export interface Bookmark {
  id: number
  name: string
  url: string
}

export interface Balance {
  site: string
  currency: string
  amount: number
  icon?: string
  marketplaceId: string
  hasData?: boolean
  status?: 'success' | 'error' | 'loading'
  error?: string
  pendingAmount?: number
}

export interface Investment {
  name: string
  type: "item" | "currency" | "stock"
  currentValue: number
  purchaseValue: number
  quantity: number
  profit: {
    "1d": number
    "7d": number
    "1m": number
    overall: number
  }
  icon?: string
  marketplaceId: string
}

export interface Transaction {
  id: string
  type: "buy" | "sell" | "deposit" | "withdrawal"
  item: string
  amount: number
  price: number
  site: string
  marketplaceId: string
  date: Date
  status: "completed" | "pending" | "failed"
}

export interface CurrencyRate {
  code: string
  name: string
  rate: number
  change: number
  changePercent: number
  icon: string
  category: "fiat" | "crypto" | "regional"
}

// === Default Configurations ===

export const DEFAULT_MARKETPLACE_SETTINGS: MarketplaceSettings[] = [
  {
    id: "steam",
    name: "Steam Market",
    icon: marketplaceIcons.steam,
    url: "https://steamcommunity.com/market/",
    syncEnabled: true,
    visualizationEnabled: true
  },
  {
    id: "csfloat",
    name: "CSFloat",
    icon: marketplaceIcons.csfloat,
    url: "https://csfloat.com/",
    syncEnabled: true,
    visualizationEnabled: true
  },
  {
    id: "buff163",
    name: "Buff163",
    icon: marketplaceIcons.buff163,
    url: "https://buff.163.com/",
    syncEnabled: true,
    visualizationEnabled: true
  },
  {
    id: "csmoney_market",
    name: "CSMoney Market",
    icon: marketplaceIcons.csmoney_market,
    url: "https://cs.money/market",
    syncEnabled: true,
    visualizationEnabled: true
  },
  {
    id: "csmoney_trade",
    name: "CSMoney Trade",
    icon: marketplaceIcons.csmoney_trade,
    url: "https://cs.money/trade",
    syncEnabled: true,
    visualizationEnabled: true
  }
]

export const DEFAULT_CURRENCY_EXCHANGE_SETTINGS: CurrencyExchangeSettings[] = [
  {
    id: "usd",
    name: "US Dollar",
    code: "USD",
    icon: "🇺🇸",
    category: "fiat",
    enabled: true
  },
  {
    id: "eur",
    name: "Euro",
    code: "EUR", 
    icon: "🇪🇺",
    category: "fiat",
    enabled: true
  },
  {
    id: "cny",
    name: "Chinese Yuan",
    code: "CNY",
    icon: "🇨🇳",
    category: "fiat",
    enabled: true
  },
  {
    id: "gbp",
    name: "British Pound",
    code: "GBP",
    icon: "🇬🇧",
    category: "fiat",
    enabled: true
  },
  {
    id: "btc",
    name: "Bitcoin",
    code: "BTC",
    icon: "₿",
    category: "crypto",
    enabled: true
  },
  {
    id: "eth",
    name: "Ethereum",
    code: "ETH",
    icon: "Ξ",
    category: "crypto",
    enabled: true
  }
]

export const DEFAULT_BOOKMARKS: Bookmark[] = [
  {
    id: 1,
    name: "Steam Market",
    url: "https://steamcommunity.com/market/"
  },
  {
    id: 2,
    name: "CSFloat",
    url: "https://csfloat.com/"
  },
  {
    id: 4,
    name: "Buff163",
    url: "https://buff.163.com/"
  },
  {
    id: 5,
    name: "CSMoney",
    url: "https://cs.money/"
  }
]

// === Mock Data for Development/Demo ===

export const MOCK_BALANCES: Balance[] = [
  {
    site: "Steam",
    currency: "USD",
    amount: 0,
    icon: marketplaceIcons.steam,
    marketplaceId: "steam",
    pendingAmount: 0
  },
  {
    site: "CSFloat",
    currency: "USD",
    amount: 0,
    icon: marketplaceIcons.csfloat,
    marketplaceId: "csfloat",
    pendingAmount:0
  },
  {
    site: "Buff163",
    currency: "CNY",
    amount: 0,
    icon: marketplaceIcons.buff163,
    marketplaceId: "buff163",
    pendingAmount: 0
  },
  {
    site: "CSMoney Market",
    currency: "USD",
    amount: 0,
    icon: marketplaceIcons.csmoney_market,
    marketplaceId: "csmoney_market"
  },
  {
    site: "CSMoney Trade",
    currency: "USD",
    amount: 0,
    icon: marketplaceIcons.csmoney_trade,
    marketplaceId: "csmoney_trade"
  }
]

export const MOCK_INVESTMENTS: Investment[] = [
  {
    name: "AK-47 Redline FT",
    type: "item",
    currentValue: 78.50,
    purchaseValue: 65.00,
    quantity: 3,
    profit: {
      "1d": 2.30,
      "7d": 8.90,
      "1m": 13.50,
      overall: 40.50
    },
    icon: "🔫",
    marketplaceId: "csfloat"
  },
  {
    name: "Bitcoin",
    type: "currency",
    currentValue: 43250.00,
    purchaseValue: 40000.00,
    quantity: 1,
    profit: {
      "1d": -850.00,
      "7d": 1200.00,
      "1m": 2100.00,
      overall: 3250.00
    },
    icon: "₿",
    marketplaceId: "csmoney_market"
  },
  {
    name: "AWP Dragon Lore",
    type: "item",
    currentValue: 2150.00,
    purchaseValue: 2300.00,
    quantity: 1,
    profit: {
      "1d": -25.00,
      "7d": -80.00,
      "1m": -120.00,
      overall: -150.00
    },
    icon: "🐉",
    marketplaceId: "steam"
  },
  {
    name: "Knife Karambit",
    type: "item",
    currentValue: 350.00,
    purchaseValue: 320.00,
    quantity: 2,
    profit: {
      "1d": 5.00,
      "7d": 15.00,
      "1m": 25.00,
      overall: 60.00
    },
    icon: "🔪",
    marketplaceId: "buff163"
  }
]

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "tx1",
    type: "buy",
    item: "AK-47 Redline FT",
    amount: 1,
    price: 65.00,
    site: "CSFloat",
    marketplaceId: "csfloat",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    status: "completed"
  },
  {
    id: "tx2",
    type: "sell",
    item: "AWP Asiimov FT",
    amount: 1,
    price: 120.50,
    site: "Steam Market",
    marketplaceId: "steam",
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    status: "completed"
  },
  {
    id: "tx3",
    type: "deposit",
    item: "USD",
    amount: 100,
    price: 100,
    site: "CSMoney Trade",
    marketplaceId: "csmoney_trade",
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    status: "completed"
  },
  {
    id: "tx4",
    type: "buy",
    item: "Karambit Fade FN",
    amount: 1,
    price: 1250.00,
    site: "Buff163",
    marketplaceId: "buff163",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    status: "pending"
  }
]

export const MOCK_CURRENCY_RATES: CurrencyRate[] = [
  {
    code: "USD",
    name: "US Dollar",
    rate: 1.00,
    change: 0.00,
    changePercent: 0.00,
    icon: "🇺🇸",
    category: "fiat"
  },
  {
    code: "EUR",
    name: "Euro",
    rate: 0.92,
    change: -0.01,
    changePercent: -1.08,
    icon: "🇪🇺",
    category: "fiat"
  },
  {
    code: "CNY",
    name: "Chinese Yuan",
    rate: 7.24,
    change: 0.12,
    changePercent: 1.68,
    icon: "🇨🇳",
    category: "regional"
  },
  {
    code: "GBP",
    name: "British Pound",
    rate: 0.79,
    change: 0.005,
    changePercent: 0.63,
    icon: "🇬🇧",
    category: "fiat"
  },
  {
    code: "BTC",
    name: "Bitcoin",
    rate: 43250.00,
    change: 1250.00,
    changePercent: 2.98,
    icon: "₿",
    category: "crypto"
  },
  {
    code: "ETH",
    name: "Ethereum",
    rate: 2580.50,
    change: -45.25,
    changePercent: -1.72,
    icon: "Ξ",
    category: "crypto"
  }
]

// === Storage Keys ===

export const STORAGE_KEYS = {
  MARKETPLACE_SETTINGS: "trade-hub-marketplace-settings",
  API_KEYS: "trade-hub-api-keys",
  CURRENCY_SETTINGS: "trade-hub-currency-settings",
  BOOKMARKS: "trade-hub-bookmarks",
  BALANCES: "trade-hub-balances"
} as const

// === Extension Installation Hook ===

export function initializeExtensionDefaults(): void {
  // Initialize marketplace settings if not exists
  if (!localStorage.getItem(STORAGE_KEYS.MARKETPLACE_SETTINGS)) {
    localStorage.setItem(
      STORAGE_KEYS.MARKETPLACE_SETTINGS,
      JSON.stringify(DEFAULT_MARKETPLACE_SETTINGS)
    )
  }

  // Initialize currency exchange settings if not exists
  if (!localStorage.getItem(STORAGE_KEYS.CURRENCY_SETTINGS)) {
    localStorage.setItem(
      STORAGE_KEYS.CURRENCY_SETTINGS,
      JSON.stringify(DEFAULT_CURRENCY_EXCHANGE_SETTINGS)
    )
  }

  // Initialize bookmarks if not exists
  if (!localStorage.getItem(STORAGE_KEYS.BOOKMARKS)) {
    localStorage.setItem(
      STORAGE_KEYS.BOOKMARKS,
      JSON.stringify(DEFAULT_BOOKMARKS)
    )
  }

  // Initialize empty API keys if not exists
  if (!localStorage.getItem(STORAGE_KEYS.API_KEYS)) {
    localStorage.setItem(
      STORAGE_KEYS.API_KEYS,
      JSON.stringify({})
    )
  }
}

// === Configuration Helper Functions ===

export function getMarketplaceSettings(): MarketplaceSettings[] {
  const saved = localStorage.getItem(STORAGE_KEYS.MARKETPLACE_SETTINGS)
  return saved ? JSON.parse(saved) : DEFAULT_MARKETPLACE_SETTINGS
}

export function getCurrencySettings(): CurrencyExchangeSettings[] {
  const saved = localStorage.getItem(STORAGE_KEYS.CURRENCY_SETTINGS)
  return saved ? JSON.parse(saved) : DEFAULT_CURRENCY_EXCHANGE_SETTINGS
}

export function getBookmarks(): Bookmark[] {
  const saved = localStorage.getItem(STORAGE_KEYS.BOOKMARKS)
  return saved ? JSON.parse(saved) : DEFAULT_BOOKMARKS
}

export function getApiKeys(): ApiKeySettings {
  const saved = localStorage.getItem(STORAGE_KEYS.API_KEYS)
  return saved ? JSON.parse(saved) : {}
}

export function saveMarketplaceSettings(settings: MarketplaceSettings[]): void {
  localStorage.setItem(STORAGE_KEYS.MARKETPLACE_SETTINGS, JSON.stringify(settings))
}

export function saveCurrencySettings(settings: CurrencyExchangeSettings[]): void {
  localStorage.setItem(STORAGE_KEYS.CURRENCY_SETTINGS, JSON.stringify(settings))
}

export function saveBookmarks(bookmarks: Bookmark[]): void {
  localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks))
}

export function saveApiKeys(apiKeys: ApiKeySettings): void {
  localStorage.setItem(STORAGE_KEYS.API_KEYS, JSON.stringify(apiKeys))
}

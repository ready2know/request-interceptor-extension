import { useState, useEffect } from "react"
import {
  getMarketplaceSettings,
  getCurrencySettings,
  MOCK_CURRENCY_RATES,
  type MarketplaceSettings,
  type CurrencyRate
} from "~src/config/defaults"



export default function CurrencyRates() {
  const [rates, setRates] = useState<CurrencyRate[]>([])
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [marketplaceSettings, setMarketplaceSettings] = useState<MarketplaceSettings[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Load marketplace and currency settings
    const settings = getMarketplaceSettings()
    setMarketplaceSettings(settings)

    // Load currency settings and filter rates
    const currencySettings = getCurrencySettings()
    const enabledCurrencies = currencySettings
      .filter(currency => currency.enabled)
      .map(currency => currency.code)

    // Filter rates based only on enabled currencies
    const relevantRates = MOCK_CURRENCY_RATES.filter(rate => 
      enabledCurrencies.includes(rate.code)
    )
    
    setRates(relevantRates)
  }, [])

  const refreshRates = () => {
    setIsLoading(true)
    setLastUpdate(new Date())
    
    // Simulate API refresh
    setTimeout(() => {
      // Reload settings in case they changed
      const settings = getMarketplaceSettings()
      setMarketplaceSettings(settings)

      // Mock currency data with random fluctuations
      const allMockRates: CurrencyRate[] = MOCK_CURRENCY_RATES.map(rate => ({
        ...rate,
        rate: rate.code === "USD" ? 1.00 : rate.rate + (Math.random() * 0.1 - 0.05),
        change: rate.code === "USD" ? 0.00 : (Math.random() * 0.2 - 0.1),
        changePercent: rate.code === "USD" ? 0.00 : (Math.random() * 2 - 1)
      }))

      // Load current currency settings
      const currencySettings = getCurrencySettings()
      const enabledCurrencies = currencySettings
        .filter(currency => currency.enabled)
        .map(currency => currency.code)

      // Filter rates based only on enabled currencies
      const relevantRates = allMockRates.filter(rate => 
        enabledCurrencies.includes(rate.code)
      )
      
      setRates(relevantRates)
      setIsLoading(false)
    }, 1000)
  }

  const getEnabledCurrenciesCount = () => {
    const currencySettings = getCurrencySettings()
    return currencySettings.filter(currency => currency.enabled).length
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "fiat": return "💵"
      case "crypto": return "🪙"
      case "regional": return "🌏"
      default: return "💱"
    }
  }

  return (
    <div className="component-card">
      <div className="component-header">
        <h3 className="component-title">
          💱 Exchange Rates
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {rates.length > 0 ? (
            <span className="currency-last-update">
              Updated: {lastUpdate.toLocaleTimeString()}
            </span>
          ) : (
            <span className="currency-last-update" style={{ color: "#adb5bd" }}>
              {getEnabledCurrenciesCount() === 0 ? "No currencies enabled" : "No rates available"}
            </span>
          )}
          <button
            onClick={refreshRates}
            disabled={isLoading}
            style={{
              padding: "6px 8px",
              backgroundColor: isLoading ? "#6c757d" : "#4c6ef5",
              border: "none",
              borderRadius: "6px",
              color: "white",
              fontSize: "0.8rem",
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? 0.7 : 1,
              transition: "background-color 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
            onMouseEnter={(e) => {
              if (!isLoading) e.currentTarget.style.backgroundColor = "#364fc7"
            }}
            onMouseLeave={(e) => {
              if (!isLoading) e.currentTarget.style.backgroundColor = "#4c6ef5"
            }}
          >
            {isLoading ? "🔄" : "🔄"}
          </button>
        </div>
      </div>

      {rates.length > 0 ? (
        <div className="currency-rates-grid">
          {rates.map((rate) => (
            <div key={rate.code} className="currency-rate-item">
              <div className="currency-rate-header">
                <div className="currency-info">
                  <span className="currency-flag">{rate.icon}</span>
                  <div>
                    <div className="currency-code">
                      {rate.code}
                      <span style={{ 
                        fontSize: "0.7rem", 
                        marginLeft: "4px", 
                        opacity: 0.7 
                      }}>
                        {getCategoryIcon(rate.category)}
                      </span>
                    </div>
                    <div className="currency-name">
                      {rate.name}
                    </div>
                  </div>
                </div>
                <div className={`currency-change-percent ${rate.change >= 0 ? 'positive' : 'negative'}`}>
                  {rate.change >= 0 ? "+" : ""}{rate.changePercent.toFixed(2)}%
                </div>
              </div>
              <div className="currency-rate-value">
                {rate.code === "BTC" || rate.code === "ETH" 
                  ? `$${rate.rate.toLocaleString()}` 
                  : rate.rate.toFixed(4)
                }
              </div>
              <div className={`currency-change-value ${rate.change >= 0 ? 'positive' : 'negative'}`}>
                {rate.change >= 0 ? "+" : ""}{rate.code === "BTC" || rate.code === "ETH" 
                  ? `$${rate.change.toFixed(2)}` 
                  : rate.change.toFixed(4)
                }
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{
          padding: "40px 20px",
          textAlign: "center",
          color: "#adb5bd"
        }}>
          {getEnabledCurrenciesCount() === 0 ? (
            <>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>💱</div>
              <div style={{ fontSize: "1rem", fontWeight: "500", marginBottom: "8px" }}>
                No Currencies Enabled
              </div>
              <div style={{ fontSize: "0.9rem", lineHeight: "1.4" }}>
                Enable currency exchanges in{" "}
                <a 
                  href="options.html" 
                  style={{ color: "#4c6ef5", textDecoration: "none" }}
                  onMouseEnter={(e) => { e.currentTarget.style.textDecoration = "underline" }}
                  onMouseLeave={(e) => { e.currentTarget.style.textDecoration = "none" }}
                >
                  Settings
                </a>{" "}
                to see currency rates
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>💱</div>
              <div style={{ fontSize: "1rem", fontWeight: "500", marginBottom: "8px" }}>
                No Rates Available
              </div>
              <div style={{ fontSize: "0.9rem", lineHeight: "1.4" }}>
                Currency exchange rates are currently unavailable
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

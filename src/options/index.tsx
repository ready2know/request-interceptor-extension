import { useState, useEffect } from "react"
import "../style.css"
import { 
  DEFAULT_MARKETPLACE_SETTINGS,
  DEFAULT_CURRENCY_EXCHANGE_SETTINGS,
  getMarketplaceSettings,
  getCurrencySettings,
  getApiKeys,
  saveMarketplaceSettings,
  saveCurrencySettings,
  saveApiKeys,
  type MarketplaceSettings,
  type ApiKeySettings,
  type CurrencyExchangeSettings
} from "~src/config/defaults"
import { marketplaceIcons } from "~src/assets/marketplaces"



export default function IndexPopup() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [marketplaces, setMarketplaces] = useState<MarketplaceSettings[]>([])
  const [hasChanges, setHasChanges] = useState(false)
  const [apiKeys, setApiKeys] = useState<ApiKeySettings>({})
  const [showApiKeys, setShowApiKeys] = useState<{[key: string]: boolean}>({})
  const [testingApiKey, setTestingApiKey] = useState<string | null>(null)
  const [currencyExchanges, setCurrencyExchanges] = useState<CurrencyExchangeSettings[]>([])

  // Initialize all settings from centralized config
  useEffect(() => {
    setMarketplaces(getMarketplaceSettings())
    setApiKeys(getApiKeys())
    setCurrencyExchanges(getCurrencySettings())
  }, [])

  const updateMarketplaceSetting = (id: string, field: 'syncEnabled' | 'visualizationEnabled', value: boolean) => {
    const updatedMarketplaces = marketplaces.map(marketplace => 
      marketplace.id === id ? { ...marketplace, [field]: value } : marketplace
    )
    setMarketplaces(updatedMarketplaces)
    setHasChanges(true)
  }

  const updateCurrencyExchangeSetting = (id: string, enabled: boolean) => {
    const updatedCurrencies = currencyExchanges.map(currency => 
      currency.id === id ? { ...currency, enabled } : currency
    )
    setCurrencyExchanges(updatedCurrencies)
    
    // Auto-save currency settings
    try {
      saveCurrencySettings(updatedCurrencies)
    } catch (err) {
      setError("Failed to save currency settings. Please try again.")
    }
  }

  const saveSettings = () => {
    setIsLoading(true)
    try {
      saveMarketplaceSettings(marketplaces)
      saveApiKeys(apiKeys)
      saveCurrencySettings(currencyExchanges)
      setHasChanges(false)
      setError(null)
      // Show success feedback briefly
      setTimeout(() => setIsLoading(false), 500)
    } catch (err) {
      setError("Failed to save settings. Please try again.")
      setIsLoading(false)
    }
  }

  const updateApiKey = (marketplaceId: string, apiKey: string) => {
    setApiKeys(prev => ({
      ...prev,
      [marketplaceId]: {
        ...prev[marketplaceId],
        apiKey,
        isValid: undefined,
        lastTested: undefined
      }
    }))
    setHasChanges(true)
  }

  const toggleApiKeyVisibility = (marketplaceId: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [marketplaceId]: !prev[marketplaceId]
    }))
  }

  const testApiKey = async (marketplaceId: string) => {
    const apiKey = apiKeys[marketplaceId]?.apiKey
    if (!apiKey) return

    setTestingApiKey(marketplaceId)
    try {
      // Mock API test - in real implementation, this would make actual API calls
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Mock success/failure (randomly for demo)
      const isValid = Math.random() > 0.3
      
      setApiKeys(prev => ({
        ...prev,
        [marketplaceId]: {
          ...prev[marketplaceId],
          isValid,
          lastTested: new Date()
        }
      }))
      setHasChanges(true)
    } catch (err) {
      setApiKeys(prev => ({
        ...prev,
        [marketplaceId]: {
          ...prev[marketplaceId],
          isValid: false,
          lastTested: new Date()
        }
      }))
      setHasChanges(true)
    } finally {
      setTestingApiKey(null)
    }
  }

  const clearApiKey = (marketplaceId: string) => {
    if (confirm("Are you sure you want to clear this API key?")) {
      setApiKeys(prev => {
        const updated = { ...prev }
        delete updated[marketplaceId]
        return updated
      })
      setHasChanges(true)
    }
  }

  const resetToDefaults = () => {
    if (confirm("Are you sure you want to reset all marketplace settings to defaults?")) {
      const defaultMarketplaces: MarketplaceSettings[] = [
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
      setMarketplaces(defaultMarketplaces)
      setHasChanges(true)
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif"
    }}>
      <div style={{ 
        padding: "40px 20px",
        maxWidth: "800px",
        margin: "0 auto"
      }}>
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <h1 style={{ 
            color: "#f8f9fa", 
            fontSize: "2.5rem", 
            fontWeight: "700",
            margin: "0 0 12px 0",
            background: "linear-gradient(135deg, #4c6ef5 0%, #7c3aed 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text"
          }}>
            Settings
          </h1>
          <p style={{ 
            color: "#adb5bd", 
            fontSize: "1.1rem", 
            margin: 0,
            opacity: 0.8
          }}>
            Configure your Trade Hub preferences
          </p>
        </div>

        <div style={{
          backgroundColor: "#1e1e3f",
          borderRadius: "16px",
          padding: "32px",
          border: "1px solid #2d3748",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
          marginBottom: "24px"
        }}>
          <h2 style={{
            color: "#f8f9fa",
            fontSize: "1.5rem",
            fontWeight: "600",
            margin: "0 0 24px 0"
          }}>
            General Settings
          </h2>
          
          <div style={{ 
            display: "flex", 
            flexDirection: "column", 
            gap: "20px" 
          }}>
            <div style={{
              padding: "20px",
              backgroundColor: "#16213e",
              borderRadius: "12px",
              border: "1px solid #4a5568"
            }}>
              <div style={{
                fontSize: "1rem",
                fontWeight: "500",
                color: "#f8f9fa",
                marginBottom: "8px"
              }}>
                Extension Status
              </div>
              <div style={{
                fontSize: "0.9rem",
                color: "#adb5bd",
                marginBottom: "16px"
              }}>
                Trade Hub is currently active and monitoring your trading activities
              </div>
              <div style={{
                display: "inline-block",
                padding: "6px 12px",
                backgroundColor: "#37b24d",
                color: "white",
                borderRadius: "6px",
                fontSize: "0.8rem",
                fontWeight: "500"
              }}>
                ✓ Active
              </div>
            </div>

            <div style={{
              padding: "20px",
              backgroundColor: "#16213e",
              borderRadius: "12px",
              border: "1px solid #4a5568"
            }}>
              <div style={{
                fontSize: "1rem",
                fontWeight: "500",
                color: "#f8f9fa",
                marginBottom: "8px"
              }}>
                Quick Access
              </div>
              <div style={{
                fontSize: "0.9rem",
                color: "#adb5bd",
                marginBottom: "16px"
              }}>
                Manage your trading bookmarks and dashboard settings
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <a 
                  href="newtab.html"
                  style={{
                    padding: "10px 16px",
                    backgroundColor: "#4c6ef5",
                    color: "white",
                    textDecoration: "none",
                    borderRadius: "8px",
                    fontSize: "0.9rem",
                    fontWeight: "500",
                    transition: "background-color 0.2s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#364fc7"
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#4c6ef5"
                  }}
                >
                  Open Dashboard
                </a>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: "#1e1e3f",
          borderRadius: "16px",
          padding: "32px",
          border: "1px solid #2d3748",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
          marginBottom: "24px"
        }}>
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center", 
            marginBottom: "24px" 
          }}>
            <h2 style={{
              color: "#f8f9fa",
              fontSize: "1.5rem",
              fontWeight: "600",
              margin: 0
            }}>
              🏪 Marketplace Settings
            </h2>
            <div style={{ display: "flex", gap: "12px" }}>
              <button 
                onClick={resetToDefaults}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "0.9rem",
                  fontWeight: "500",
                  cursor: "pointer",
                  transition: "background-color 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#5a6268"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#6c757d"
                }}
              >
                Reset Defaults
              </button>
              {hasChanges && (
                <button 
                  onClick={saveSettings}
                  disabled={isLoading}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: isLoading ? "#6c757d" : "#37b24d",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "0.9rem",
                    fontWeight: "500",
                    cursor: isLoading ? "not-allowed" : "pointer",
                    transition: "background-color 0.2s ease"
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoading) e.currentTarget.style.backgroundColor = "#2f9e44"
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoading) e.currentTarget.style.backgroundColor = "#37b24d"
                  }}
                >
                  {isLoading ? "Saving..." : "💾 Save Changes"}
                </button>
              )}
            </div>
          </div>

          {error && (
            <div style={{
              padding: "12px 16px",
              backgroundColor: "#dc3545",
              color: "white",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "0.9rem"
            }}>
              ⚠️ {error}
            </div>
          )}

          <div style={{
            fontSize: "0.95rem",
            color: "#adb5bd",
            marginBottom: "24px",
            lineHeight: "1.5"
          }}>
            Configure marketplace settings including sync preferences, dashboard visibility, and optional API keys. 
            Synchronization enables automatic balance and transaction updates, while visualization controls what appears 
            in your dashboard widgets. API keys are optional and enable enhanced features.
          </div>
          
          <div style={{ 
            display: "grid",
            gap: "16px"
          }}>
            {marketplaces.map((marketplace) => (
              <div key={marketplace.id} style={{
                padding: "20px",
                backgroundColor: "#16213e",
                borderRadius: "12px",
                border: "1px solid #4a5568"
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "16px"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <img 
                      src={marketplace.icon} 
                      alt={marketplace.name}
                      style={{ 
                        width: "24px", 
                        height: "24px", 
                        borderRadius: "4px",
                        objectFit: "contain"
                      }} 
                    />
                    <div>
                      <div style={{
                        fontSize: "1.1rem",
                        fontWeight: "600",
                        color: "#f8f9fa",
                        marginBottom: "4px"
                      }}>
                        {marketplace.name}
                      </div>
                      <div style={{
                        fontSize: "0.85rem",
                        color: "#adb5bd"
                      }}>
                        {marketplace.url}
                      </div>
                    </div>
                  </div>
                  <a 
                    href={marketplace.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#4c6ef5",
                      color: "white",
                      textDecoration: "none",
                      borderRadius: "6px",
                      fontSize: "0.8rem",
                      fontWeight: "500",
                      transition: "background-color 0.2s ease"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#364fc7"
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#4c6ef5"
                    }}
                  >
                    🔗 Open
                  </a>
                </div>

                                  <div style={{ 
                    display: "grid", 
                    gridTemplateColumns: "1fr 1fr", 
                    gap: "16px",
                    marginBottom: "20px"
                  }}>
                    <div style={{
                      padding: "16px",
                      backgroundColor: "#0f1419",
                      borderRadius: "8px",
                      border: "1px solid #2d3748"
                    }}>
                      <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px"
                      }}>
                        <div style={{
                          fontSize: "0.9rem",
                          fontWeight: "500",
                          color: "#f8f9fa"
                        }}>
                          🔄 Synchronization
                        </div>
                        <label style={{ 
                          position: "relative", 
                          display: "inline-block", 
                          width: "50px", 
                          height: "24px" 
                        }}>
                          <input
                            type="checkbox"
                            checked={marketplace.syncEnabled}
                            onChange={(e) => updateMarketplaceSetting(marketplace.id, 'syncEnabled', e.target.checked)}
                            style={{ opacity: 0, width: 0, height: 0 }}
                          />
                          <span style={{
                            position: "absolute",
                            cursor: "pointer",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: marketplace.syncEnabled ? "#37b24d" : "#6c757d",
                            transition: "0.3s",
                            borderRadius: "24px"
                          }}>
                            <span style={{
                              position: "absolute",
                              content: "",
                              height: "18px",
                              width: "18px",
                              left: marketplace.syncEnabled ? "29px" : "3px",
                              bottom: "3px",
                              backgroundColor: "white",
                              transition: "0.3s",
                              borderRadius: "50%"
                            }} />
                          </span>
                        </label>
                      </div>
                      <div style={{
                        fontSize: "0.8rem",
                        color: "#adb5bd",
                        lineHeight: "1.4"
                      }}>
                        Automatically fetch balances and transactions
                      </div>
                    </div>

                    <div style={{
                      padding: "16px",
                      backgroundColor: "#0f1419",
                      borderRadius: "8px",
                      border: "1px solid #2d3748"
                    }}>
                      <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px"
                      }}>
                        <div style={{
                          fontSize: "0.9rem",
                          fontWeight: "500",
                          color: "#f8f9fa"
                        }}>
                          📊 Visualization
                        </div>
                        <label style={{ 
                          position: "relative", 
                          display: "inline-block", 
                          width: "50px", 
                          height: "24px" 
                        }}>
                          <input
                            type="checkbox"
                            checked={marketplace.visualizationEnabled}
                            onChange={(e) => updateMarketplaceSetting(marketplace.id, 'visualizationEnabled', e.target.checked)}
                            style={{ opacity: 0, width: 0, height: 0 }}
                          />
                          <span style={{
                            position: "absolute",
                            cursor: "pointer",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: marketplace.visualizationEnabled ? "#37b24d" : "#6c757d",
                            transition: "0.3s",
                            borderRadius: "24px"
                          }}>
                            <span style={{
                              position: "absolute",
                              content: "",
                              height: "18px",
                              width: "18px",
                              left: marketplace.visualizationEnabled ? "29px" : "3px",
                              bottom: "3px",
                              backgroundColor: "white",
                              transition: "0.3s",
                              borderRadius: "50%"
                            }} />
                          </span>
                        </label>
                      </div>
                      <div style={{
                        fontSize: "0.8rem",
                        color: "#adb5bd",
                        lineHeight: "1.4"
                      }}>
                        Show in dashboard widgets and charts
                      </div>
                    </div>
                  </div>

                  {/* API Key Section */}
                  <div style={{
                    padding: "16px",
                    backgroundColor: "#0f1419",
                    borderRadius: "8px",
                    border: "1px solid #2d3748"
                  }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "12px"
                    }}>
                      <div style={{
                        fontSize: "0.9rem",
                        fontWeight: "500",
                        color: "#f8f9fa"
                      }}>
                        🔑 API Key (Optional)
                      </div>
                      {(() => {
                        const apiKeyData = apiKeys[marketplace.id]
                        return apiKeyData?.isValid !== undefined && (
                          <div style={{
                            display: "inline-block",
                            padding: "3px 6px",
                            backgroundColor: apiKeyData.isValid ? "#37b24d" : "#dc3545",
                            color: "white",
                            borderRadius: "4px",
                            fontSize: "0.7rem",
                            fontWeight: "500"
                          }}>
                            {apiKeyData.isValid ? "✓ Valid" : "✗ Invalid"}
                          </div>
                        )
                      })()}
                    </div>
                    
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto auto auto",
                      gap: "8px",
                      alignItems: "center",
                      marginBottom: "8px"
                    }}>
                      <input
                        type={showApiKeys[marketplace.id] ? "text" : "password"}
                        value={apiKeys[marketplace.id]?.apiKey || ""}
                        onChange={(e) => updateApiKey(marketplace.id, e.target.value)}
                        placeholder={`Enter ${marketplace.name} API key...`}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          backgroundColor: "#16213e",
                          border: "1px solid #2d3748",
                          borderRadius: "6px",
                          color: "#f8f9fa",
                          fontSize: "0.85rem",
                          outline: "none",
                          transition: "border-color 0.2s ease"
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = "#4c6ef5"
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = "#2d3748"
                        }}
                      />

                      <button
                        onClick={() => toggleApiKeyVisibility(marketplace.id)}
                        style={{
                          padding: "8px",
                          backgroundColor: "#4a5568",
                          border: "none",
                          borderRadius: "6px",
                          color: "#f8f9fa",
                          cursor: "pointer",
                          fontSize: "0.8rem",
                          transition: "background-color 0.2s ease"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#5a6268"
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#4a5568"
                        }}
                      >
                        {showApiKeys[marketplace.id] ? "🙈" : "👁️"}
                      </button>

                      <button
                        onClick={() => testApiKey(marketplace.id)}
                        disabled={!apiKeys[marketplace.id]?.apiKey || testingApiKey === marketplace.id}
                        style={{
                          padding: "8px 12px",
                          backgroundColor: apiKeys[marketplace.id]?.apiKey ? "#4c6ef5" : "#6c757d",
                          border: "none",
                          borderRadius: "6px",
                          color: "white",
                          cursor: apiKeys[marketplace.id]?.apiKey ? "pointer" : "not-allowed",
                          fontSize: "0.8rem",
                          fontWeight: "500",
                          transition: "background-color 0.2s ease",
                          minWidth: "60px"
                        }}
                        onMouseEnter={(e) => {
                          if (apiKeys[marketplace.id]?.apiKey && testingApiKey !== marketplace.id) {
                            e.currentTarget.style.backgroundColor = "#364fc7"
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (apiKeys[marketplace.id]?.apiKey && testingApiKey !== marketplace.id) {
                            e.currentTarget.style.backgroundColor = "#4c6ef5"
                          }
                        }}
                      >
                        {testingApiKey === marketplace.id ? "🔄" : "Test"}
                      </button>

                      <button
                        onClick={() => clearApiKey(marketplace.id)}
                        disabled={!apiKeys[marketplace.id]?.apiKey}
                        style={{
                          padding: "8px",
                          backgroundColor: apiKeys[marketplace.id]?.apiKey ? "#dc3545" : "#6c757d",
                          border: "none",
                          borderRadius: "6px",
                          color: "white",
                          cursor: apiKeys[marketplace.id]?.apiKey ? "pointer" : "not-allowed",
                          fontSize: "0.8rem",
                          transition: "background-color 0.2s ease"
                        }}
                        onMouseEnter={(e) => {
                          if (apiKeys[marketplace.id]?.apiKey) {
                            e.currentTarget.style.backgroundColor = "#c82333"
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (apiKeys[marketplace.id]?.apiKey) {
                            e.currentTarget.style.backgroundColor = "#dc3545"
                          }
                        }}
                      >
                        🗑️
                      </button>
                    </div>

                    {apiKeys[marketplace.id]?.lastTested && (
                      <div style={{
                        fontSize: "0.75rem",
                        color: "#adb5bd"
                      }}>
                        Last tested: {apiKeys[marketplace.id].lastTested.toLocaleString()}
                      </div>
                    )}

                    <div style={{
                      fontSize: "0.75rem",
                      color: "#adb5bd",
                      lineHeight: "1.3",
                      marginTop: "8px"
                    }}>
                      API keys enable enhanced sync features and are stored locally
                    </div>
                  </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          backgroundColor: "#1e1e3f",
          borderRadius: "16px",
          padding: "32px",
          border: "1px solid #2d3748",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
          marginBottom: "24px"
        }}>
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center", 
            marginBottom: "24px" 
          }}>
            <h2 style={{
              color: "#f8f9fa",
              fontSize: "1.5rem",
              fontWeight: "600",
              margin: 0
            }}>
              💱 Currency Exchange Settings
            </h2>
          </div>

          <div style={{
            fontSize: "0.95rem",
            color: "#adb5bd",
            marginBottom: "24px",
            lineHeight: "1.5"
          }}>
            Control which currency exchanges are displayed in your dashboard. 
            Disabled currencies will not appear in the exchange rates widget, 
            allowing you to customize your view based on your preferences.
          </div>
          
          <div style={{ 
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px"
          }}>
            {currencyExchanges.map((currency) => {
              const getCategoryIcon = (category: string) => {
                switch (category) {
                  case "fiat": return "💵"
                  case "crypto": return "🪙"
                  case "regional": return "🌏"
                  default: return "💱"
                }
              }

              return (
                <div key={currency.id} style={{
                  padding: "20px",
                  backgroundColor: "#16213e",
                  borderRadius: "12px",
                  border: "1px solid #4a5568"
                }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "16px"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span style={{ fontSize: "1.5rem" }}>{currency.icon}</span>
                      <div>
                        <div style={{
                          fontSize: "1.1rem",
                          fontWeight: "600",
                          color: "#f8f9fa",
                          marginBottom: "4px",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px"
                        }}>
                          {currency.code}
                          <span style={{ 
                            fontSize: "0.7rem", 
                            opacity: 0.7 
                          }}>
                            {getCategoryIcon(currency.category)}
                          </span>
                        </div>
                        <div style={{
                          fontSize: "0.85rem",
                          color: "#adb5bd"
                        }}>
                          {currency.name}
                        </div>
                      </div>
                    </div>
                    <label style={{ 
                      position: "relative", 
                      display: "inline-block", 
                      width: "50px", 
                      height: "24px" 
                    }}>
                      <input
                        type="checkbox"
                        checked={currency.enabled}
                        onChange={(e) => updateCurrencyExchangeSetting(currency.id, e.target.checked)}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: "absolute",
                        cursor: "pointer",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: currency.enabled ? "#37b24d" : "#6c757d",
                        transition: "0.3s",
                        borderRadius: "24px"
                      }}>
                        <span style={{
                          position: "absolute",
                          content: "",
                          height: "18px",
                          width: "18px",
                          left: currency.enabled ? "29px" : "3px",
                          bottom: "3px",
                          backgroundColor: "white",
                          transition: "0.3s",
                          borderRadius: "50%"
                        }} />
                      </span>
                    </label>
                  </div>

                  <div style={{
                    fontSize: "0.8rem",
                    color: "#adb5bd",
                    lineHeight: "1.4"
                  }}>
                    Category: {currency.category}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div style={{
          backgroundColor: "#1e1e3f",
          borderRadius: "16px",
          padding: "32px",
          border: "1px solid #2d3748",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)"
        }}>
          <h2 style={{
            color: "#f8f9fa",
            fontSize: "1.5rem",
            fontWeight: "600",
            margin: "0 0 24px 0"
          }}>
            About Trade Hub
          </h2>
          
          <div style={{
            padding: "20px",
            backgroundColor: "#16213e",
            borderRadius: "12px",
            border: "1px solid #4a5568"
          }}>
            <div style={{
              fontSize: "0.9rem",
              color: "#adb5bd",
              lineHeight: "1.6"
            }}>
              <p style={{ margin: "0 0 12px 0" }}>
                <strong style={{ color: "#f8f9fa" }}>Version:</strong> 0.0.1
              </p>
              <p style={{ margin: "0 0 12px 0" }}>
                <strong style={{ color: "#f8f9fa" }}>Description:</strong> Steam trade hub extension for quick access to trading platforms
              </p>
              <p style={{ margin: 0 }}>
                <strong style={{ color: "#f8f9fa" }}>Author:</strong> r2trade
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
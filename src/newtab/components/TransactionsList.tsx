import { useState, useEffect } from "react"
import {
  getMarketplaceSettings,
  MOCK_TRANSACTIONS,
  type MarketplaceSettings,
  type Transaction
} from "~src/config/defaults"
import { useTransactions } from "~src/hooks/useTransactions"



export default function TransactionsList() {
  const {
    transactions: fetchedTransactions,
    isLoading,
    isSyncing,
    refreshTransactions,
    syncStatus
  } = useTransactions()
  
  const [filter, setFilter] = useState<"all" | "buy" | "sell" | "deposit" | "withdrawal">("all")
  const [marketplaceSettings, setMarketplaceSettings] = useState<MarketplaceSettings[]>([])
  const [useMockData, setUseMockData] = useState(false) // Toggle for development

  useEffect(() => {
    // Load marketplace settings
    const settings = getMarketplaceSettings()
    setMarketplaceSettings(settings)
  }, [])

  // Use either fetched transactions or mock data based on toggle
  const transactions = useMockData ? (() => {
    const settings = getMarketplaceSettings()
    const enabledMarketplaces = settings
      .filter(setting => setting.visualizationEnabled)
      .map(setting => setting.id)
    
    return MOCK_TRANSACTIONS
      .filter(transaction => enabledMarketplaces.includes(transaction.marketplaceId))
      .sort((a, b) => b.date.getTime() - a.date.getTime())
  })() : fetchedTransactions

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "buy": return "🛒"
      case "sell": return "💰"
      case "deposit": return "⬇️"
      case "withdrawal": return "⬆️"
      default: return "📝"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "#37b24d"
      case "pending": return "#fd7e14"
      case "failed": return "#e03131"
      default: return "#adb5bd"
    }
  }

  const filteredTransactions = filter === "all" 
    ? transactions 
    : transactions.filter(tx => tx.type === filter)

  const getEnabledMarketplacesCount = () => {
    return marketplaceSettings.filter(setting => setting.visualizationEnabled).length
  }

  const handleRefreshTransactions = async () => {
    if (useMockData) {
      // Original mock data refresh logic for development/demo
      const settings = getMarketplaceSettings()
      setMarketplaceSettings(settings)
    } else {
      // Use the real transaction refresh function
      await refreshTransactions()
    }
  }

  return (
    <div className="component-card">
      <div className="component-header">
        <h3 className="component-title">
          📋 Recent Transactions {!useMockData && transactions.length > 0 && `(${transactions.length})`}
          {isSyncing && <span style={{ color: "#fd7e14", fontSize: "0.8rem", marginLeft: "8px" }}>syncing...</span>}
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="transactions-filter"
          >
            <option value="all">All</option>
            <option value="buy">Purchases</option>
            <option value="sell">Sales</option>
            <option value="deposit">Deposits</option>
            <option value="withdrawal">Withdrawals</option>
          </select>
          
          {/* Development toggle */}
          <button
            onClick={() => setUseMockData(!useMockData)}
            style={{
              padding: "4px 6px",
              backgroundColor: useMockData ? "#fd7e14" : "#6c757d",
              border: "none",
              borderRadius: "4px",
              color: "white",
              fontSize: "0.7rem",
              cursor: "pointer"
            }}
            title={useMockData ? "Using mock data" : "Using real data"}
          >
            {useMockData ? "MOCK" : "LIVE"}
          </button>

          <button
            onClick={handleRefreshTransactions}
            disabled={isLoading || isSyncing}
            style={{
              padding: "6px 8px",
              backgroundColor: (isLoading || isSyncing) ? "#6c757d" : "#4c6ef5",
              border: "none",
              borderRadius: "6px",
              color: "white",
              fontSize: "0.8rem",
              cursor: (isLoading || isSyncing) ? "not-allowed" : "pointer",
              opacity: (isLoading || isSyncing) ? 0.7 : 1,
              transition: "background-color 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
            onMouseEnter={(e) => {
              if (!isLoading && !isSyncing) e.currentTarget.style.backgroundColor = "#364fc7"
            }}
            onMouseLeave={(e) => {
              if (!isLoading && !isSyncing) e.currentTarget.style.backgroundColor = "#4c6ef5"
            }}
            title={isSyncing ? "Syncing transactions..." : "Refresh transactions"}
          >
            {(isLoading || isSyncing) ? "🔄" : "🔄"}
          </button>
        </div>
      </div>

      <div className="transactions-container custom-scrollbar">
        {filteredTransactions.map((transaction) => (
          <div key={transaction.id} className="transaction-item">
            <div className="transaction-content">
              <div className="transaction-info">
                <span className="transaction-type-icon">{getTypeIcon(transaction.type)}</span>
                <div>
                  <div className="transaction-item-name">
                    {transaction.item}
                  </div>
                  <div className="transaction-details">
                    {transaction.site} • {transaction.date.toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="transaction-values">
                <div className={`transaction-amount ${transaction.type === "buy" || transaction.type === "deposit" ? 'negative' : 'positive'}`}>
                  {transaction.type === "buy" || transaction.type === "deposit" ? "-" : "+"}${transaction.price.toFixed(2)}
                </div>
                <div className={`transaction-status ${transaction.status}`}>
                  {transaction.status}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTransactions.length === 0 && (
        <div className="transactions-empty">
          {getEnabledMarketplacesCount() === 0 ? (
            <>
              🏪 No marketplaces enabled for visualization.{" "}
              <a 
                href="options.html" 
                style={{ color: "#4c6ef5", textDecoration: "none" }}
                onMouseEnter={(e) => { e.currentTarget.style.textDecoration = "underline" }}
                onMouseLeave={(e) => { e.currentTarget.style.textDecoration = "none" }}
              >
                Enable in Settings
              </a>
            </>
          ) : useMockData ? (
            "No mock transactions found for the selected filter."
          ) : isSyncing ? (
            "🔄 Syncing transactions from marketplaces..."
          ) : transactions.length === 0 ? (
            <>
              📭 No transactions available from enabled marketplaces.{" "}
              <button 
                onClick={handleRefreshTransactions}
                style={{ 
                  color: "#4c6ef5", 
                  background: "none", 
                  border: "none", 
                  textDecoration: "underline",
                  cursor: "pointer",
                  fontSize: "inherit"
                }}
              >
                Try refreshing
              </button>
            </>
          ) : (
            "No transactions found for the selected filter."
          )}
        </div>
      )}
    </div>
  )
}

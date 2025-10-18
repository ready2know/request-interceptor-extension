import { useState, useEffect } from "react"
import {
  getMarketplaceSettings,
  MOCK_INVESTMENTS,
  type MarketplaceSettings,
  type Investment
} from "~src/config/defaults"



export default function InvestmentsBlock() {
  const [investments, setInvestments] = useState<Investment[]>([])
  const [marketplaceSettings, setMarketplaceSettings] = useState<MarketplaceSettings[]>([])

  useEffect(() => {
    // Load marketplace settings
    const settings = getMarketplaceSettings()
    setMarketplaceSettings(settings)

    // Filter investments based on visualization settings
    const enabledMarketplaces = settings
      .filter(setting => setting.visualizationEnabled)
      .map(setting => setting.id)
    
    const filteredInvestments = MOCK_INVESTMENTS.filter(investment => 
      enabledMarketplaces.includes(investment.marketplaceId)
    )
    
    setInvestments(filteredInvestments)
  }, [])

  const getTotalValue = () => {
    return investments.reduce((total, inv) => total + (inv.currentValue * inv.quantity), 0)
  }

  const getTotalOverallProfit = () => {
    return investments.reduce((total, inv) => total + inv.profit.overall, 0)
  }

  const getTotalOverallProfitPercent = () => {
    const totalPurchase = investments.reduce((total, inv) => total + (inv.purchaseValue * inv.quantity), 0)
    return totalPurchase > 0 ? (getTotalOverallProfit() / totalPurchase) * 100 : 0
  }

  const getEnabledMarketplacesCount = () => {
    return marketplaceSettings.filter(setting => setting.visualizationEnabled).length
  }

  return (
    <div className="component-card">
      <div className="component-header">
        <h3 className="component-title">
          📈 Investments
        </h3>
        {investments.length > 0 ? (
          <div className="investments-summary">
            <div className="investments-total-value">
              ${getTotalValue().toFixed(2)}
            </div>
            <div className={`investments-total-change ${getTotalOverallProfit() >= 0 ? 'positive' : 'negative'}`}>
              {getTotalOverallProfit() >= 0 ? "+" : ""}${getTotalOverallProfit().toFixed(2)} ({getTotalOverallProfitPercent().toFixed(2)}%)
            </div>
          </div>
        ) : (
          <div className="investments-summary" style={{ color: "#adb5bd", fontSize: "0.9rem" }}>
            {getEnabledMarketplacesCount() === 0 ? "No marketplaces enabled" : "No investments available"}
          </div>
        )}
      </div>

      {investments.length > 0 ? (
        <div className="investments-grid custom-scrollbar">
          {investments.map((investment, index) => (
            <div key={index} className="investment-card">
              <div className="investment-card-header">
                <span className="investment-icon">{investment.icon}</span>
                <div className="investment-quantity">×{investment.quantity}</div>
              </div>
              <div className="investment-card-content">
                <div className="investment-name">
                  {investment.name}
                </div>
                <div className="investment-total-value">
                  ${(investment.currentValue * investment.quantity).toFixed(2)}
                </div>
                <div className="investment-profits">
                  <div className="profit-row">
                    <span className="profit-label">1D:</span>
                    <span className={`profit-value ${investment.profit["1d"] >= 0 ? 'positive' : 'negative'}`}>
                      {investment.profit["1d"] >= 0 ? "+" : ""}${investment.profit["1d"].toFixed(2)}
                    </span>
                  </div>
                  <div className="profit-row">
                    <span className="profit-label">7D:</span>
                    <span className={`profit-value ${investment.profit["7d"] >= 0 ? 'positive' : 'negative'}`}>
                      {investment.profit["7d"] >= 0 ? "+" : ""}${investment.profit["7d"].toFixed(2)}
                    </span>
                  </div>
                  <div className="profit-row">
                    <span className="profit-label">1M:</span>
                    <span className={`profit-value ${investment.profit["1m"] >= 0 ? 'positive' : 'negative'}`}>
                      {investment.profit["1m"] >= 0 ? "+" : ""}${investment.profit["1m"].toFixed(2)}
                    </span>
                  </div>
                  <div className="profit-row">
                    <span className="profit-label">Total:</span>
                    <span className={`profit-value ${investment.profit.overall >= 0 ? 'positive' : 'negative'}`}>
                      {investment.profit.overall >= 0 ? "+" : ""}${investment.profit.overall.toFixed(2)}
                    </span>
                  </div>
                </div>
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
          {getEnabledMarketplacesCount() === 0 ? (
            <>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>🏪</div>
              <div style={{ fontSize: "1rem", fontWeight: "500", marginBottom: "8px" }}>
                No Marketplaces Enabled
              </div>
              <div style={{ fontSize: "0.9rem", lineHeight: "1.4" }}>
                Enable marketplace visualization in{" "}
                <a 
                  href="options.html" 
                  style={{ color: "#4c6ef5", textDecoration: "none" }}
                  onMouseEnter={(e) => { e.currentTarget.style.textDecoration = "underline" }}
                  onMouseLeave={(e) => { e.currentTarget.style.textDecoration = "none" }}
                >
                  Settings
                </a>{" "}
                to see your investments
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>📈</div>
              <div style={{ fontSize: "1rem", fontWeight: "500", marginBottom: "8px" }}>
                No Investments Available
              </div>
              <div style={{ fontSize: "0.9rem", lineHeight: "1.4" }}>
                Your enabled marketplaces don't have investment data yet
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

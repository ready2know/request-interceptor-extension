import React from "react"

import {
  getMarketplaceSettings,
  type MarketplaceSettings
} from "~src/config/defaults"
import { useBalances } from "~src/hooks/useBalances"
import { getTotalUSD } from "~src/utils/currency"

// Marketplace color schemes for gradient backgrounds
const marketplaceColors = {
  steam: {
    primary: "#0B689D",
    secondary: "#031234",
    accent: "#ffffff"
  },
  csfloat: {
    primary: "#30363F",
    secondary: "#237BFF",
    accent: "#ffffff"
  },
  buff163: {
    primary: "#000000",
    secondary: "#ffffff",
    accent: "#000000"
  },
  csmoney_market: {
    primary: "#1C1B21",
    secondary: "#D55F94",
    accent: "#1C1B21"
  },
  csmoney_trade: {
    primary: "#D55F94",
    secondary: "#ffffff",
    accent: "#FFFFFF"
  }
}

export default function BalancesBlock() {
  const {
    balances,
    isLoading,
    isSyncing,
    lastSyncTime,
    refreshBalances,
    syncStatus
  } = useBalances()

  const marketplaceSettings = getMarketplaceSettings()

  const getMarketplaceGradient = (marketplaceId: string) => {
    const colors =
      marketplaceColors[marketplaceId as keyof typeof marketplaceColors]
    if (!colors) {
      // Fallback gradient for unknown marketplaces
      return "linear-gradient(90deg, rgba(76, 110, 245, 0.4) 0%, rgba(76, 110, 245, 0.2) 40%, rgba(76, 110, 245, 0.1) 70%, transparent 100%)"
    }

    return `linear-gradient(140deg, ${colors.primary}50 0%, ${colors.secondary}35 50%, ${colors.accent}10 70%, transparent 85%)`
  }

  const getEnabledMarketplacesCount = () => {
    return marketplaceSettings.filter((setting) => setting.visualizationEnabled)
      .length
  }

  const handleBalanceClick = (marketplaceId: string) => {
    const marketplace = marketplaceSettings.find(
      (setting) => setting.id === marketplaceId
    )
    if (marketplace?.url) {
      window.open(marketplace.url, "_blank")
    }
  }

  return (
    <div className="component-card">
      <div className="component-header">
        <h3 className="component-title">💳 Balances</h3>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {balances.length > 0 ? (
            <div className="balances-total">
              {balances.some((b) => b.hasData !== false) ? (
                <span>
                  <span style={{ color: "#fff" }}> Total:
                  <span style={{ color: "#BCC8FB" }}> ${getTotalUSD(balances).toFixed(2)}</span>
                  </span>
                </span>
              ) : (
                <span style={{ color: "#adb5bd", fontSize: "0.9rem" }}>
                  No balance data yet
                </span>
              )}
            </div>
          ) : (
            <div
              className="balances-total"
              style={{ color: "#adb5bd", fontSize: "0.9rem" }}>
              {getEnabledMarketplacesCount() === 0
                ? "No marketplaces enabled"
                : "No balances available"}
            </div>
          )}
          <button
            onClick={refreshBalances}
            disabled={isLoading || isSyncing}
            style={{
              padding: "6px 8px",
              backgroundColor: isLoading || isSyncing ? "#6c757d" : "#4c6ef5",
              border: "none",
              borderRadius: "6px",
              color: "white",
              fontSize: "0.8rem",
              cursor: isLoading || isSyncing ? "not-allowed" : "pointer",
              opacity: isLoading || isSyncing ? 0.7 : 1,
              transition: "background-color 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
            onMouseEnter={(e) => {
              if (!isLoading && !isSyncing)
                e.currentTarget.style.backgroundColor = "#364fc7"
            }}
            onMouseLeave={(e) => {
              if (!isLoading && !isSyncing)
                e.currentTarget.style.backgroundColor = "#4c6ef5"
            }}
            title={isSyncing ? "Sync in progress..." : "Refresh balances"}>
            {isLoading || isSyncing ? "🔄" : "🔄"}
          </button>
        </div>
      </div>

      {balances.length > 0 ? (
        <div className="balances-grid">
          {balances.map((balance, index) => {
            const supportsPendingBalance =
              ["steam", "csfloat", "buff163"].includes(balance.marketplaceId) &&
              balance.hasData !== false
            const pendingAmount = balance.pendingAmount || 0

            return (
              
              <div
                key={index}
                className="balance-item"
                onClick={() => handleBalanceClick(balance.marketplaceId)}
                style={{
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  transform: "scale(1)",
                  opacity: balance.hasData === false ? 0.7 : 1,
                  minHeight: "60px", // Fixed height for all balance items
                  display: "flex",
                  alignItems: "center",
                  background: getMarketplaceGradient(balance.marketplaceId)
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.02)"
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(91, 122, 249, 0.65)"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)"
                  e.currentTarget.style.boxShadow = ""
                }}
                title={
                  balance.hasData === false
                    ? "No balance data available"
                    : balance.status === "error"
                      ? balance.error
                      : undefined
                }>
                {/* Balance content */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    width: "100%",
                    borderRadius: "8px",
                    padding: "4px",
                    position: "relative",
                    overflow: "hidden"
                  }}>
                  {/* Background gradient overlay - covers entire area */}
                  <div
                    style={{
                      position: "absolute",
                      top: "0",
                      left: "48px", // Start right after the icon + its margin
                      right: "0",
                      bottom: "0",
                      // background: getMarketplaceGradient(balance.marketplaceId),
                      zIndex: 0,
                      pointerEvents: "none",
                      borderRadius: "0 8px 8px 0" // Match parent border radius on right side
                    }}
                  />

                  {/* Icon */}
                  <img
                    src={balance.icon}
                    alt={balance.site}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "6px",
                      objectFit: "contain",
                      position: "relative",
                      zIndex: 1,
                      flexShrink: 0
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      position: "relative",
                      zIndex: 1
                    }}>
                    <div
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: "600",
                        color: "#FFFFFF",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        textShadow: "0 1px 2px rgba(0, 0, 0, 0.3)"
                      }}>
                      {balance.site}
                    </div>
                  </div>
                  <div
                    style={{
                      textAlign: "right",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      justifyContent: supportsPendingBalance
                        ? "flex-start"
                        : "center",
                      gap: "2px",
                      height: supportsPendingBalance ? "auto" : "32px", // Match icon height for centering
                      position: "relative",
                      zIndex: 1
                    }}>
                    {/* Main balance */}
                    <div
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: "700",
                        color:
                          balance.hasData === false
                            ? "#bbb"
                            : balance.status === "error"
                              ? "#ff6b6b"
                              : "#FFFFFF",
                        display: "flex",
                        alignItems: "baseline",
                        gap: "3px",
                        textShadow: "0 1px 2px rgba(0, 0, 0, 0.4)"
                      }}>
                      {balance.hasData === false ? (
                        <span>-</span>
                      ) : balance.status === "error" ? (
                        <span title={balance.error}>Error</span>
                      ) : (
                        <>
                          <span>{balance.amount.toFixed(2)}</span>
                          <span
                            style={{
                              fontSize: "0.65rem",
                              color: "#E0E0E0",
                              fontWeight: "500",
                              textShadow: "0 1px 2px rgba(0, 0, 0, 0.3)"
                            }}>
                            {balance.currency}
                          </span>
                        </>
                      )}
                    </div>
                    {/* Pending balance on same line area */}
                    {supportsPendingBalance && (
                      <div
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: "600",
                          color: "#FFD700",
                          display: "flex",
                          alignItems: "baseline",
                          gap: "3px",
                          textShadow: "0 1px 2px rgba(0, 0, 0, 0.4)"
                        }}>
                        <span style={{ fontSize: "0.6rem" }}>⏳</span>
                        <span>{pendingAmount.toFixed(2)}</span>
                        <span
                          style={{
                            fontSize: "0.6rem",
                            color: "#FFD700",
                            fontWeight: "500",
                            textShadow: "0 1px 2px rgba(0, 0, 0, 0.3)"
                          }}>
                          {balance.currency}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div
          style={{
            padding: "24px 16px",
            textAlign: "center",
            color: "#adb5bd"
          }}>
          {getEnabledMarketplacesCount() === 0 ? (
            <>
              <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>🏪</div>
              <div
                style={{
                  fontSize: "0.85rem",
                  fontWeight: "500",
                  marginBottom: "6px"
                }}>
                No Marketplaces Enabled
              </div>
              <div style={{ fontSize: "0.75rem", lineHeight: "1.3" }}>
                Enable marketplace visualization in{" "}
                <a
                  href="options.html"
                  style={{ color: "#4c6ef5", textDecoration: "none" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.textDecoration = "underline"
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.textDecoration = "none"
                  }}>
                  Settings
                </a>{" "}
                to see balances here
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>💰</div>
              <div
                style={{
                  fontSize: "0.85rem",
                  fontWeight: "500",
                  marginBottom: "6px"
                }}>
                No Balances Available
              </div>
              <div style={{ fontSize: "0.75rem", lineHeight: "1.3" }}>
                Your enabled marketplaces don't have balance data yet
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

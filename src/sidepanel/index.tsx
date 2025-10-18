import { useState } from "react"
import "../style.css"

export default function IndexPopup() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <div style={{
      width: "100%",
      minHeight: "100vh",
      background: "linear-gradient(180deg, #0f0f23 0%, #1a1a2e 100%)",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif",
      color: "#f8f9fa"
    }}>
      <div style={{ padding: "24px 20px" }}>
        <div style={{ 
          textAlign: "center", 
          marginBottom: "32px",
          paddingBottom: "24px",
          borderBottom: "1px solid #2d3748"
        }}>
          <h1 style={{ 
            fontSize: "1.5rem", 
            fontWeight: "700",
            margin: "0 0 8px 0",
            background: "linear-gradient(135deg, #4c6ef5 0%, #7c3aed 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text"
          }}>
            Trade Hub
          </h1>
          <p style={{ 
            color: "#adb5bd", 
            fontSize: "0.85rem", 
            margin: 0,
            opacity: 0.8
          }}>
            Side Panel
          </p>
        </div>

        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          gap: "12px" 
        }}>
          <a 
            href="newtab.html"
            style={{
              padding: "16px",
              backgroundColor: "#1e1e3f",
              border: "1px solid #4a5568",
              borderRadius: "12px",
              textDecoration: "none",
              color: "#f8f9fa",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              transition: "all 0.2s ease",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#16213e"
              e.currentTarget.style.borderColor = "#4c6ef5"
              e.currentTarget.style.transform = "translateY(-2px)"
              e.currentTarget.style.boxShadow = "0 4px 16px rgba(76, 110, 245, 0.2)"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#1e1e3f"
              e.currentTarget.style.borderColor = "#4a5568"
              e.currentTarget.style.transform = "translateY(0)"
              e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.3)"
            }}
          >
            <div style={{
              width: "32px",
              height: "32px",
              backgroundColor: "#4c6ef5",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1rem"
            }}>
              🏠
            </div>
            <div style={{ 
              textAlign: "center" 
            }}>
              <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>Dashboard</div>
              <div style={{ fontSize: "0.75rem", color: "#adb5bd", opacity: 0.8 }}>
                Main trading hub
              </div>
            </div>
          </a>

          <a 
            href="options.html"
            style={{
              padding: "16px",
              backgroundColor: "#1e1e3f",
              border: "1px solid #4a5568",
              borderRadius: "12px",
              textDecoration: "none",
              color: "#f8f9fa",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              transition: "all 0.2s ease",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#16213e"
              e.currentTarget.style.borderColor = "#4c6ef5"
              e.currentTarget.style.transform = "translateY(-2px)"
              e.currentTarget.style.boxShadow = "0 4px 16px rgba(76, 110, 245, 0.2)"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#1e1e3f"
              e.currentTarget.style.borderColor = "#4a5568"
              e.currentTarget.style.transform = "translateY(0)"
              e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.3)"
            }}
          >
            <div style={{
              width: "32px",
              height: "32px",
              backgroundColor: "#7c3aed",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1rem"
            }}>
              ⚙️
            </div>
            <div style={{ 
              textAlign: "center" 
            }}>
              <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>Settings</div>
              <div style={{ fontSize: "0.75rem", color: "#adb5bd", opacity: 0.8 }}>
                Configure preferences
              </div>
            </div>
          </a>
        </div>

        <div style={{ 
          marginTop: "32px", 
          padding: "16px", 
          backgroundColor: "#16213e", 
          borderRadius: "10px",
          border: "1px solid #2d3748",
          textAlign: "center"
        }}>
          <div style={{ 
            fontSize: "0.75rem", 
            color: "#adb5bd",
            opacity: 0.7,
            lineHeight: "1.4"
          }}>
            <div>Trade Hub v0.0.1</div>
            <div style={{ marginTop: "4px" }}>Steam Trading Extension</div>
          </div>
        </div>
      </div>
    </div>
  )
}
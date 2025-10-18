import { useState } from "react"
import "../style.css"

export default function IndexPopup() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <div style={{
      width: "350px",
      minHeight: "400px",
      background: "linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)",
      color: "#f8f9fa",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif"
    }}>
      <div style={{ padding: "24px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <h1 style={{ 
            fontSize: "1.75rem", 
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
            margin: 0, 
            color: "#adb5bd", 
            fontSize: "0.9rem",
            opacity: 0.8
          }}>
            Your trading dashboard
          </p>
        </div>

        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          gap: "16px" 
        }}>
          <a 
            href="newtab.html"
            style={{
              padding: "16px 20px",
              backgroundColor: "#1e1e3f",
              border: "1px solid #4a5568",
              borderRadius: "12px",
              textDecoration: "none",
              color: "#f8f9fa",
              display: "flex",
              alignItems: "center",
              gap: "12px",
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
              width: "40px",
              height: "40px",
              backgroundColor: "#4c6ef5",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.2rem"
            }}>
              🏠
            </div>
            <div>
              <div style={{ fontWeight: "600", fontSize: "1rem" }}>Dashboard</div>
              <div style={{ fontSize: "0.85rem", color: "#adb5bd", opacity: 0.8 }}>
                Open trading dashboard
              </div>
            </div>
          </a>

          <a 
            href="options.html"
            style={{
              padding: "16px 20px",
              backgroundColor: "#1e1e3f",
              border: "1px solid #4a5568",
              borderRadius: "12px",
              textDecoration: "none",
              color: "#f8f9fa",
              display: "flex",
              alignItems: "center",
              gap: "12px",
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
              width: "40px",
              height: "40px",
              backgroundColor: "#7c3aed",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.2rem"
            }}>
              ⚙️
            </div>
            <div>
              <div style={{ fontWeight: "600", fontSize: "1rem" }}>Settings</div>
              <div style={{ fontSize: "0.85rem", color: "#adb5bd", opacity: 0.8 }}>
                Configure your preferences
              </div>
            </div>
          </a>
        </div>

        <div style={{ 
          marginTop: "24px", 
          padding: "16px", 
          backgroundColor: "#16213e", 
          borderRadius: "10px",
          border: "1px solid #2d3748"
        }}>
          <div style={{ 
            fontSize: "0.8rem", 
            color: "#adb5bd", 
            textAlign: "center",
            opacity: 0.7
          }}>
            Version 0.0.1 • Steam Trading Extension
          </div>
        </div>
      </div>
    </div>
  )
}
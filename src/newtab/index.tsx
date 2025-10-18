import { useState } from "react"
import Sidebar from "./components/Sidebar"
import DashboardPage from "./pages/DashboardPage"
import PortfolioPage from "./pages/PortfolioPage"
import "@/style.css"

export default function IndexPopup() {
  const [currentPage, setCurrentPage] = useState("dashboard")

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "portfolio":
        return <PortfolioPage />
      default:
        return <DashboardPage />
    }
  }

  return (
    <div className="trade-hub-container">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      <div className="main-content">
        {renderCurrentPage()}
      </div>
    </div>
  )
}
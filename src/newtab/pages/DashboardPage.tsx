import BookmarksGrid from "@/newtab/components/BookmarksGrid"
import BalancesBlock from "@/newtab/components/BalancesBlock"
import InvestmentsBlock from "@/newtab/components/InvestmentsBlock"
import TransactionsList from "@/newtab/components/TransactionsList"
import CurrencyRates from "@/newtab/components/CurrencyRates"

export default function DashboardPage() {
  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        {/* <p className="page-subtitle">Your trading overview</p> */}
      </div>

      <div className="page-content">
        {/* Quick Access Bookmarks */}
        {/* <div className="bookmarks-section">
          <BookmarksGrid />
        </div> */}

        {/* Main Dashboard Grid */}
        <div className="dashboard-grid">
          <BalancesBlock />
          <InvestmentsBlock />
        </div>

        {/* Bottom Section */}
        <div className="dashboard-bottom">
          <TransactionsList />
          <CurrencyRates />
        </div>
      </div>
    </div>
  )
}

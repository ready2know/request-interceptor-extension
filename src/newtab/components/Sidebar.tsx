import { useState } from "react"

interface SidebarProps {
  currentPage: string
  onPageChange: (page: string) => void
}

export default function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      action: 'navigate'
    },
    {
      id: 'portfolio',
      label: 'Portfolio',
      icon: '💼',
      action: 'navigate'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: '⚙️',
      action: 'options'
    }
  ]

  const handleItemClick = (item: typeof menuItems[0]) => {
    if (item.action === 'options') {
      // Open extension options page
      if (chrome?.runtime?.openOptionsPage) {
        chrome.runtime.openOptionsPage()
      } else {
        // Fallback for development or unsupported browsers
        console.warn('Chrome extension API not available')
      }
    } else {
      // Normal navigation
      onPageChange(item.id)
    }
  }

  return (
    <div className="sidebar">
      {/* Logo Section */}
      <div className="sidebar-logo">
        <div className="logo-icon">🔥</div>
        <div className="logo-text">Trade Hub</div>
      </div>

      {/* Navigation Menu */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleItemClick(item)}
            className={`sidebar-nav-item ${currentPage === item.id && item.action === 'navigate' ? 'active' : ''}`}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span className="sidebar-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

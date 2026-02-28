import React, { useState } from 'react'
import Sidebar from './Sidebar.jsx'

const VIEW_TITLES = {
  dashboard: 'Dashboard',
  projects: 'Projects',
  'project-detail': 'Project Detail',
  contractors: 'Contractors',
  'contractor-detail': 'Contractor Detail',
  calendar: 'Calendar',
  settings: 'Settings',
}

export default function Layout({ view, navigate, currentUser, setCurrentUser, openLogger, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar
        currentView={view}
        navigate={navigate}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="main-area">
        <header className="main-header">
          <div className="flex-center gap-10">
            <button
              className="hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6"/>
                <line x1="3" y1="12" x2="21" y2="12"/>
                <line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <span className="main-header-title">{VIEW_TITLES[view] || 'Home CRM'}</span>
          </div>
          <div className="main-header-actions">
            <button className="quick-log-btn" onClick={() => openLogger()}>
              <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>
              Log Interaction
            </button>
          </div>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  )
}

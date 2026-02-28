import React from 'react'
import { USERS } from '../../config.js'

const NAV_ITEMS = [
  { view: 'dashboard', icon: '⌂', label: 'Dashboard' },
  { view: 'projects', icon: '🔨', label: 'Projects' },
  { view: 'contractors', icon: '👷', label: 'Contractors' },
  { view: 'calendar', icon: '📅', label: 'Calendar' },
]

const BOTTOM_ITEMS = [
  { view: 'settings', icon: '⚙', label: 'Settings' },
]

export default function Sidebar({ currentView, navigate, currentUser, setCurrentUser, isOpen, onClose }) {
  return (
    <>
      {isOpen && <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-title">🏠 Home CRM</div>
          <div className="sidebar-logo-sub">Brownstone Dashboard</div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Navigation</div>
          {NAV_ITEMS.map(item => (
            <button
              key={item.view}
              className={`sidebar-item ${currentView === item.view || (currentView === 'project-detail' && item.view === 'projects') || (currentView === 'contractor-detail' && item.view === 'contractors') ? 'active' : ''}`}
              onClick={() => { navigate(item.view); onClose?.() }}
            >
              <span className="sidebar-item-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {BOTTOM_ITEMS.map(item => (
            <button
              key={item.view}
              className={`sidebar-item ${currentView === item.view ? 'active' : ''}`}
              onClick={() => { navigate(item.view); onClose?.() }}
            >
              <span className="sidebar-item-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}

          <div style={{ marginTop: 12 }}>
            <div className="user-label" style={{ marginBottom: 6 }}>Logged in as</div>
            <div className="user-toggle">
              {USERS.map(u => (
                <button
                  key={u}
                  className={`user-toggle-btn ${currentUser === u ? 'active' : ''}`}
                  onClick={() => setCurrentUser(u)}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

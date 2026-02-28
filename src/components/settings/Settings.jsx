import React, { useState } from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import { useToast } from '../common/Toast.jsx'
import { APPS_SCRIPT_URL } from '../../config.js'

export default function Settings() {
  const { projects, contractors, interactions, calendarEvents, budgetItems, resetToSampleData, clearAllData } = useApp()
  const toast = useToast()
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const handleReset = () => {
    resetToSampleData()
    setConfirmReset(false)
    toast('Reset to sample data!', 'success')
  }

  const handleClear = () => {
    clearAllData()
    setConfirmClear(false)
    toast('All data cleared', 'success')
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">App configuration and data management</p>
        </div>
      </div>

      {/* Data overview */}
      <div className="settings-section">
        <div className="settings-section-header">Data Overview</div>
        {[
          { label: 'Projects', count: projects.length },
          { label: 'Contractors', count: contractors.length },
          { label: 'Interactions', count: interactions.length },
          { label: 'Calendar Events', count: calendarEvents.length },
          { label: 'Budget Items', count: budgetItems.length },
        ].map(item => (
          <div key={item.label} className="settings-item">
            <div>
              <div className="settings-item-label">{item.label}</div>
            </div>
            <strong>{item.count}</strong>
          </div>
        ))}
      </div>

      {/* Backend config */}
      <div className="settings-section">
        <div className="settings-section-header">Backend Configuration</div>
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Apps Script Backend</div>
            <div className="settings-item-desc">
              {APPS_SCRIPT_URL
                ? `Connected: ${APPS_SCRIPT_URL.slice(0, 60)}…`
                : 'Not configured — using local browser storage (localStorage)'}
            </div>
          </div>
          <span style={{
            fontSize: 12,
            fontWeight: 700,
            padding: '3px 8px',
            borderRadius: 20,
            background: APPS_SCRIPT_URL ? 'var(--green-light)' : 'var(--amber-light)',
            color: APPS_SCRIPT_URL ? 'var(--green)' : 'var(--amber)',
          }}>
            {APPS_SCRIPT_URL ? 'Connected' : 'Local Only'}
          </span>
        </div>
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Storage Mode</div>
            <div className="settings-item-desc">
              {APPS_SCRIPT_URL ? 'Reading from and writing to Google Sheets via Apps Script' : 'All data stored in browser localStorage on this device'}
            </div>
          </div>
        </div>
        {!APPS_SCRIPT_URL && (
          <div className="settings-item" style={{ background: 'var(--amber-light)' }}>
            <div>
              <div className="settings-item-label" style={{ color: 'var(--amber)' }}>⚠ Local Mode</div>
              <div className="settings-item-desc">
                Data is only saved in this browser. To share between devices, configure your Google Apps Script URL in <code>.env.local</code> as <code>VITE_APPS_SCRIPT_URL</code>.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Data management */}
      <div className="settings-section">
        <div className="settings-section-header">Data Management</div>
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Reset to Sample Data</div>
            <div className="settings-item-desc">
              Restore the sample projects, contractors, and interactions. This will overwrite all current data.
            </div>
          </div>
          {confirmReset ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setConfirmReset(false)}>Cancel</button>
              <button className="btn btn-danger btn-sm" onClick={handleReset}>Confirm Reset</button>
            </div>
          ) : (
            <button className="btn btn-secondary btn-sm" onClick={() => setConfirmReset(true)}>Reset</button>
          )}
        </div>
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Clear All Data</div>
            <div className="settings-item-desc">
              Delete everything and start fresh. This action cannot be undone.
            </div>
          </div>
          {confirmClear ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setConfirmClear(false)}>Cancel</button>
              <button className="btn btn-danger btn-sm" onClick={handleClear}>Yes, Clear Everything</button>
            </div>
          ) : (
            <button className="btn btn-danger btn-sm" onClick={() => setConfirmClear(true)}>Clear All</button>
          )}
        </div>
      </div>

      {/* About */}
      <div className="settings-section">
        <div className="settings-section-header">About</div>
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Home CRM</div>
            <div className="settings-item-desc">A shared operating system for managing your brownstone, home improvement projects, and contractor relationships.</div>
          </div>
          <span className="text-muted text-sm">v1.0</span>
        </div>
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Built For</div>
            <div className="settings-item-desc">Jeff & Alexandra</div>
          </div>
          <span style={{ fontSize: 20 }}>🏠</span>
        </div>
        <div className="settings-item">
          <div>
            <div className="settings-item-label">Tech Stack</div>
            <div className="settings-item-desc">React · Google Sheets · Google Apps Script · Gmail</div>
          </div>
        </div>
      </div>

      {/* Setup checklist */}
      <div className="settings-section">
        <div className="settings-section-header">Setup Checklist</div>
        {[
          { done: true, label: 'App running locally', desc: 'You\'re here!' },
          { done: Boolean(APPS_SCRIPT_URL), label: 'Google Apps Script configured', desc: 'Set VITE_APPS_SCRIPT_URL in .env.local' },
          { done: Boolean(APPS_SCRIPT_URL), label: 'Google Sheet connected', desc: 'Deploy Apps Script as Web App to connect your Sheet' },
          { done: false, label: 'Gmail label trigger installed', desc: 'Run installEmailTrigger() in Apps Script to enable auto-email capture' },
          { done: false, label: 'Deployed to Vercel/Netlify', desc: 'Deploy for access from any device' },
        ].map((item, i) => (
          <div key={i} className="settings-item">
            <div>
              <div className="settings-item-label">
                <span style={{ marginRight: 6 }}>{item.done ? '✅' : '⬜'}</span>
                {item.label}
              </div>
              <div className="settings-item-desc">{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

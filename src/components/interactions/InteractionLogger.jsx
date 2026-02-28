import React, { useState } from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import Modal from '../common/Modal.jsx'
import { useToast } from '../common/Toast.jsx'
import { todayStr } from '../../utils/index.js'
import { INTERACTION_TYPES, USERS } from '../../config.js'

export default function InteractionLogger({ defaults = {}, currentUser, onClose }) {
  const { contractors, projects, addInteraction } = useApp()
  const toast = useToast()

  const [form, setForm] = useState({
    date: defaults.date || todayStr(),
    contractorId: defaults.contractorId || '',
    projectId: defaults.projectId || '',
    type: defaults.type || 'call',
    summary: defaults.summary || '',
    nextStep: defaults.nextStep || '',
    loggedBy: currentUser || USERS[0],
  })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.summary.trim()) return
    setSaving(true)
    try {
      await addInteraction({ ...form, source: 'manual' })
      toast('Interaction logged!', 'success')
      onClose()
    } catch (err) {
      toast('Failed to log interaction', 'error')
    } finally {
      setSaving(false)
    }
  }

  // Sort contractors and projects for the dropdowns
  const activeContractors = [...contractors]
    .filter(c => c.status === 'active')
    .sort((a, b) => a.name.localeCompare(b.name))
  const allContractors = [...contractors]
    .filter(c => c.status !== 'active')
    .sort((a, b) => a.name.localeCompare(b.name))

  const activeProjects = projects
    .filter(p => p.status === 'active')
    .sort((a, b) => a.name.localeCompare(b.name))
  const otherProjects = projects
    .filter(p => p.status !== 'active')
    .sort((a, b) => a.name.localeCompare(b.name))

  const TYPE_ICONS = { call: '📞', email: '✉️', 'in-person': '🤝', text: '💬' }

  return (
    <Modal
      title="Log Interaction"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={saving || !form.summary.trim()}
          >
            {saving ? 'Saving…' : 'Log Interaction'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        {/* Interaction Type — visual selector */}
        <div className="form-group">
          <label>Type</label>
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            {INTERACTION_TYPES.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => set('type', t)}
                style={{
                  flex: 1,
                  padding: '8px 4px',
                  border: `2px solid ${form.type === t ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)',
                  background: form.type === t ? 'var(--accent-light)' : 'var(--card-bg)',
                  color: form.type === t ? 'var(--accent)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  transition: 'all 0.15s',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 18, marginBottom: 2 }}>{TYPE_ICONS[t]}</div>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row form-row-2">
          <div className="form-group">
            <label>Contractor</label>
            <select value={form.contractorId} onChange={e => set('contractorId', e.target.value)}>
              <option value="">— Select contractor —</option>
              {activeContractors.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.trade})</option>
              ))}
              {allContractors.length > 0 && (
                <optgroup label="Inactive">
                  {allContractors.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
          <div className="form-group">
            <label>Project</label>
            <select value={form.projectId} onChange={e => set('projectId', e.target.value)}>
              <option value="">— Select project —</option>
              {activeProjects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
              {otherProjects.length > 0 && (
                <optgroup label="Completed / On Hold">
                  {otherProjects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
        </div>

        <div className="form-row form-row-2">
          <div className="form-group">
            <label>Date</label>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Logged By</label>
            <div style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', marginTop: 0 }}>
              {USERS.map(u => (
                <button
                  key={u}
                  type="button"
                  onClick={() => set('loggedBy', u)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    border: 'none',
                    background: form.loggedBy === u ? 'var(--accent)' : 'transparent',
                    color: form.loggedBy === u ? '#fff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: 13,
                    transition: 'all 0.15s',
                  }}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>Summary *</label>
          <textarea
            value={form.summary}
            onChange={e => set('summary', e.target.value)}
            placeholder="What was discussed? What happened?"
            rows={4}
            required
            autoFocus
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Next Step</label>
          <input
            value={form.nextStep}
            onChange={e => set('nextStep', e.target.value)}
            placeholder="What needs to happen next? (optional)"
          />
        </div>
      </form>
    </Modal>
  )
}

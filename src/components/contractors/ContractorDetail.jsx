import React, { useState } from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import Badge from '../common/Badge.jsx'
import { StarRating } from '../common/Badge.jsx'
import EmptyState from '../common/EmptyState.jsx'
import { useToast } from '../common/Toast.jsx'
import { formatDate, formatDateShort, sortBy, truncate } from '../../utils/index.js'
import { PROJECT_CATEGORIES, PROJECT_STATUSES, CONTRACTOR_STATUSES } from '../../config.js'

const INTERACTION_ICONS = { call: '📞', email: '✉️', 'in-person': '🤝', text: '💬' }

const TRADES = [
  'General Contractor', 'Plumbing', 'Electrical', 'HVAC', 'Roofing',
  'Cabinetry & Millwork', 'Flooring', 'Painting', 'Waterproofing',
  'Masonry', 'Landscaping', 'Cleaning', 'Other',
]

function EditContractorForm({ contractor, onSave, onCancel, saving }) {
  const [form, setForm] = useState({
    name: contractor.name || '',
    company: contractor.company || '',
    phone: contractor.phone || '',
    email: contractor.email || '',
    trade: contractor.trade || 'General Contractor',
    rating: contractor.rating || 0,
    status: contractor.status || 'active',
    notes: contractor.notes || '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ ...form, rating: Number(form.rating) })
  }

  return (
    <form onSubmit={handleSubmit} className="edit-form">
      <div className="form-row form-row-2">
        <div className="form-group">
          <label>Name</label>
          <input value={form.name} onChange={e => set('name', e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Company</label>
          <input value={form.company} onChange={e => set('company', e.target.value)} />
        </div>
      </div>
      <div className="form-row form-row-2">
        <div className="form-group">
          <label>Phone</label>
          <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={form.email} onChange={e => set('email', e.target.value)} />
        </div>
      </div>
      <div className="form-row form-row-3">
        <div className="form-group">
          <label>Trade</label>
          <select value={form.trade} onChange={e => set('trade', e.target.value)}>
            {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Rating</label>
          <select value={form.rating} onChange={e => set('rating', e.target.value)}>
            <option value={0}>Not rated</option>
            {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Status</label>
          <select value={form.status} onChange={e => set('status', e.target.value)}>
            {CONTRACTOR_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Notes</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} />
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}

export default function ContractorDetail({ id, navigate, openLogger }) {
  const { contractors, projects, interactions, updateContractor } = useApp()
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('Interactions')

  const contractor = contractors.find(c => c.id === id)
  if (!contractor) {
    return (
      <div>
        <button className="back-btn" onClick={() => navigate('contractors')}>← Back to Contractors</button>
        <EmptyState icon="🔍" title="Contractor not found" />
      </div>
    )
  }

  const contractorInteractions = sortBy(
    interactions.filter(i => i.contractorId === id),
    'date', 'desc'
  )

  const linkedProjects = projects.filter(p => p.contractorIds?.includes(id))

  const initials = (name) => name?.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2) || '?'

  const handleSave = async (data) => {
    setSaving(true)
    try {
      await updateContractor(id, data)
      setEditing(false)
      toast('Contractor updated', 'success')
    } catch (e) {
      toast('Failed to save', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <button className="back-btn" onClick={() => navigate('contractors')}>← Contractors</button>

      {/* Hero */}
      <div className="detail-hero">
        <div className="detail-hero-top">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div className="contractor-card-avatar" style={{ width: 56, height: 56, fontSize: 22, flexShrink: 0 }}>
              {initials(contractor.name)}
            </div>
            <div>
              <div className="detail-name">{contractor.name}</div>
              <div className="detail-meta">
                <span className="text-secondary" style={{ fontSize: 14 }}>{contractor.company}</span>
                <Badge label={contractor.trade} type="complete" />
                <Badge label={contractor.status} type={contractor.status} />
                {contractor.rating > 0 && <StarRating rating={contractor.rating} />}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => openLogger({ contractorId: id })}>
              + Log Interaction
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel' : '✏ Edit'}
            </button>
          </div>
        </div>

        {editing ? (
          <EditContractorForm
            contractor={contractor}
            onSave={handleSave}
            onCancel={() => setEditing(false)}
            saving={saving}
          />
        ) : (
          <>
            <div className="info-grid" style={{ marginTop: 16 }}>
              <div>
                <div className="info-item-label">Phone</div>
                <div className="info-item-value">
                  {contractor.phone
                    ? <a href={`tel:${contractor.phone}`} style={{ color: 'var(--accent)', textDecoration: 'none' }}>{contractor.phone}</a>
                    : '—'
                  }
                </div>
              </div>
              <div>
                <div className="info-item-label">Email</div>
                <div className="info-item-value">
                  {contractor.email
                    ? <a href={`mailto:${contractor.email}`} style={{ color: 'var(--accent)', textDecoration: 'none' }}>{contractor.email}</a>
                    : '—'
                  }
                </div>
              </div>
              <div>
                <div className="info-item-label">Trade</div>
                <div className="info-item-value">{contractor.trade || '—'}</div>
              </div>
              <div>
                <div className="info-item-label">Interactions</div>
                <div className="info-item-value">{contractorInteractions.length}</div>
              </div>
            </div>

            {contractor.notes && (
              <div className="notes-text">{contractor.notes}</div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              {contractor.phone && (
                <a href={`tel:${contractor.phone}`} className="btn btn-secondary btn-sm">📞 Call</a>
              )}
              {contractor.email && (
                <a href={`mailto:${contractor.email}`} className="btn btn-secondary btn-sm">✉ Email</a>
              )}
            </div>
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {['Interactions', 'Projects'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
            {t === 'Interactions' && contractorInteractions.length > 0 &&
              <span className="text-muted text-xs" style={{ marginLeft: 4 }}>({contractorInteractions.length})</span>
            }
            {t === 'Projects' && linkedProjects.length > 0 &&
              <span className="text-muted text-xs" style={{ marginLeft: 4 }}>({linkedProjects.length})</span>
            }
          </button>
        ))}
      </div>

      {tab === 'Interactions' && (
        contractorInteractions.length === 0 ? (
          <EmptyState
            icon="💬"
            title="No interactions yet"
            body="Log your first call, email, or visit with this contractor."
            action={<button className="btn btn-primary" onClick={() => openLogger({ contractorId: id })}>Log Interaction</button>}
          />
        ) : (
          <div className="timeline">
            {contractorInteractions.map(item => {
              const project = projects.find(p => p.id === item.projectId)
              const cls = `timeline-dot timeline-dot-${item.type}`
              return (
                <div key={item.id} className="timeline-item">
                  <div className={cls}>{INTERACTION_ICONS[item.type] || '●'}</div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <Badge label={item.type} type={item.type} />
                      {project && (
                        <span
                          className="text-sm"
                          style={{ color: 'var(--accent)', cursor: 'pointer' }}
                          onClick={() => navigate('project-detail', project.id)}
                        >
                          {project.name}
                        </span>
                      )}
                      <span className="timeline-date">{formatDate(item.date)}</span>
                      {item.source === 'auto-email' && <Badge label="auto-email" type="auto-email" />}
                    </div>
                    <div className="timeline-summary">{item.summary}</div>
                    {item.nextStep && (
                      <div className="timeline-nextstep">→ Next: {item.nextStep}</div>
                    )}
                    <div className="timeline-meta">
                      <span>Logged by {item.loggedBy}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}

      {tab === 'Projects' && (
        linkedProjects.length === 0 ? (
          <EmptyState icon="🔨" title="No linked projects" body="This contractor isn't linked to any projects yet." />
        ) : (
          <div className="projects-grid">
            {linkedProjects.map(project => (
              <div key={project.id} className="project-card" onClick={() => navigate('project-detail', project.id)}>
                <div className="project-card-header">
                  <div className="project-card-name">{project.name}</div>
                  <Badge label={project.status.replace('-', ' ')} type={project.status} />
                </div>
                <div className="project-card-meta">
                  <Badge label={project.category} type={project.category} />
                  {project.targetCompletion && <span>Due {formatDateShort(project.targetCompletion)}</span>}
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}

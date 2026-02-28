import React, { useState } from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import Badge from '../common/Badge.jsx'
import EmptyState from '../common/EmptyState.jsx'
import Modal from '../common/Modal.jsx'
import BudgetTable from '../budget/BudgetTable.jsx'
import { useToast } from '../common/Toast.jsx'
import { formatDate, formatCurrency, sortBy, formatDateShort, relativeDate, truncate } from '../../utils/index.js'
import { PROJECT_CATEGORIES, PROJECT_STATUSES, EVENT_COLORS } from '../../config.js'
import { todayStr } from '../../utils/index.js'

const INTERACTION_ICONS = { call: '📞', email: '✉️', 'in-person': '🤝', text: '💬' }

function TabTimeline({ projectId, interactions, contractors, navigate }) {
  const sorted = sortBy(interactions.filter(i => i.projectId === projectId), 'date', 'desc')

  if (sorted.length === 0) {
    return <EmptyState icon="💬" title="No interactions yet" body="Log your first contractor call or email for this project." />
  }

  return (
    <div className="timeline">
      {sorted.map(item => {
        const contractor = contractors.find(c => c.id === item.contractorId)
        const cls = `timeline-dot timeline-dot-${item.type}`
        return (
          <div key={item.id} className="timeline-item">
            <div className={cls} title={item.type}>
              {INTERACTION_ICONS[item.type] || '●'}
            </div>
            <div className="timeline-content">
              <div className="timeline-header">
                <Badge label={item.type} type={item.type} />
                {contractor && (
                  <span
                    className="text-sm"
                    style={{ color: 'var(--accent)', cursor: 'pointer' }}
                    onClick={() => navigate('contractor-detail', contractor.id)}
                  >
                    {contractor.name}
                  </span>
                )}
                <span className="timeline-date">{formatDate(item.date)}</span>
                {item.source === 'auto-email' && <Badge label="auto-email" type="auto-email" />}
              </div>
              <div className="timeline-summary">{item.summary}</div>
              {item.nextStep && (
                <div className="timeline-nextstep">
                  → Next: {item.nextStep}
                </div>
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
}

function TabCalendar({ projectId, calendarEvents, contractors }) {
  const events = sortBy(calendarEvents.filter(e => e.projectId === projectId), 'date', 'asc')

  if (events.length === 0) {
    return <EmptyState icon="📅" title="No calendar events" body="Events linked to this project will appear here." />
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {events.map(event => {
        const contractor = contractors.find(c => c.id === event.contractorId)
        const color = EVENT_COLORS[event.type] || '#64748b'
        const isPast = event.date < todayStr()
        return (
          <div key={event.id} className="card card-sm" style={{ borderLeft: `3px solid ${color}`, opacity: isPast ? 0.6 : 1 }}>
            <div className="flex-between">
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{event.title}</div>
                <div className="text-sm text-muted" style={{ marginTop: 3 }}>
                  {relativeDate(event.date)}{event.time ? ` · ${formatTime12(event.time)}` : ''}
                  {contractor ? ` · ${contractor.name}` : ''}
                </div>
                {event.notes && <div className="text-sm text-muted" style={{ marginTop: 4 }}>{event.notes}</div>}
              </div>
              <Badge label={event.type} type={event.type} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function formatTime12(t) {
  if (!t) return ''
  const [h, m] = t.split(':')
  const hr = parseInt(h, 10)
  return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
}

function EditProjectForm({ project, contractors, onSave, onCancel, saving }) {
  const [form, setForm] = useState({
    name: project.name || '',
    category: project.category || 'renovation',
    status: project.status || 'active',
    startDate: project.startDate || '',
    targetCompletion: project.targetCompletion || '',
    budget: project.budget || '',
    contractorIds: project.contractorIds || [],
    notes: project.notes || '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleContractor = (id) =>
    set('contractorIds', form.contractorIds.includes(id)
      ? form.contractorIds.filter(x => x !== id)
      : [...form.contractorIds, id])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ ...form, budget: form.budget ? Number(form.budget) : 0 })
  }

  return (
    <form onSubmit={handleSubmit} className="edit-form">
      <div className="form-row form-row-2">
        <div className="form-group">
          <label>Project Name</label>
          <input value={form.name} onChange={e => set('name', e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Category</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {PROJECT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row form-row-3">
        <div className="form-group">
          <label>Status</label>
          <select value={form.status} onChange={e => set('status', e.target.value)}>
            {PROJECT_STATUSES.map(s => <option key={s} value={s}>{s.replace('-', ' ')}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Start Date</label>
          <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Target Completion</label>
          <input type="date" value={form.targetCompletion} onChange={e => set('targetCompletion', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>Budget ($)</label>
        <input type="number" min="0" value={form.budget} onChange={e => set('budget', e.target.value)} placeholder="0" />
      </div>
      {contractors.length > 0 && (
        <div className="form-group">
          <label>Linked Contractors</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {contractors.map(c => (
              <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={form.contractorIds.includes(c.id)}
                  onChange={() => toggleContractor(c.id)}
                />
                {c.name}
              </label>
            ))}
          </div>
        </div>
      )}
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

const TABS = ['Overview', 'Interactions', 'Calendar', 'Budget']

export default function ProjectDetail({ id, navigate, openLogger }) {
  const { projects, contractors, interactions, calendarEvents, budgetItems, updateProject } = useApp()
  const toast = useToast()
  const [tab, setTab] = useState('Overview')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const project = projects.find(p => p.id === id)
  if (!project) {
    return (
      <div>
        <button className="back-btn" onClick={() => navigate('projects')}>← Back to Projects</button>
        <EmptyState icon="🔍" title="Project not found" />
      </div>
    )
  }

  const projectContractors = contractors.filter(c => project.contractorIds?.includes(c.id))
  const projectBudget = budgetItems.filter(b => b.projectId === id)
  const totalQuoted = projectBudget.reduce((s, b) => s + (b.quoteAmount || 0), 0)
  const totalPaid = projectBudget.reduce((s, b) => s + (b.paidAmount || 0), 0)

  const handleSave = async (data) => {
    setSaving(true)
    try {
      await updateProject(id, data)
      setEditing(false)
      toast('Project updated', 'success')
    } catch (e) {
      toast('Failed to save', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <button className="back-btn" onClick={() => navigate('projects')}>← Projects</button>

      {/* Hero */}
      <div className="detail-hero">
        <div className="detail-hero-top">
          <div>
            <div className="detail-name">{project.name}</div>
            <div className="detail-meta">
              <Badge label={project.status.replace('-', ' ')} type={project.status} />
              <Badge label={project.category} type={project.category} />
              {project.budget > 0 && (
                <span className="text-sm text-muted">{formatCurrency(project.budget)} budget</span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => openLogger({ projectId: id })}>
              + Log Interaction
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel' : '✏ Edit'}
            </button>
          </div>
        </div>

        {editing ? (
          <EditProjectForm
            project={project}
            contractors={contractors}
            onSave={handleSave}
            onCancel={() => setEditing(false)}
            saving={saving}
          />
        ) : (
          <>
            <div className="info-grid">
              <div>
                <div className="info-item-label">Start Date</div>
                <div className="info-item-value">{formatDate(project.startDate) || '—'}</div>
              </div>
              <div>
                <div className="info-item-label">Target Completion</div>
                <div className="info-item-value">{formatDate(project.targetCompletion) || '—'}</div>
              </div>
              <div>
                <div className="info-item-label">Total Budget</div>
                <div className="info-item-value">{formatCurrency(project.budget) || '—'}</div>
              </div>
              <div>
                <div className="info-item-label">Quoted / Paid</div>
                <div className="info-item-value">{formatCurrency(totalQuoted)} / {formatCurrency(totalPaid)}</div>
              </div>
            </div>

            {project.notes && (
              <div className="notes-text">{project.notes}</div>
            )}

            {projectContractors.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div className="info-item-label" style={{ marginBottom: 6 }}>Contractors</div>
                <div className="linked-contractors">
                  {projectContractors.map(c => (
                    <div
                      key={c.id}
                      className="linked-contractor-chip"
                      onClick={() => navigate('contractor-detail', c.id)}
                    >
                      👷 {c.name} <span className="text-xs text-muted">({c.trade})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {TABS.map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
            {t === 'Interactions' && interactions.filter(i => i.projectId === id).length > 0 &&
              <span className="text-muted text-xs" style={{ marginLeft: 4 }}>({interactions.filter(i => i.projectId === id).length})</span>
            }
            {t === 'Budget' && projectBudget.length > 0 &&
              <span className="text-muted text-xs" style={{ marginLeft: 4 }}>({projectBudget.length})</span>
            }
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Budget Summary</div>
            </div>
            {projectBudget.length === 0 ? (
              <div className="text-muted text-sm">No budget items yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Total Quoted', value: totalQuoted, color: 'var(--amber)' },
                  { label: 'Total Invoiced', value: projectBudget.reduce((s, b) => s + (b.invoiceAmount || 0), 0), color: 'var(--blue)' },
                  { label: 'Total Paid', value: totalPaid, color: 'var(--green)' },
                  { label: 'Remaining Budget', value: (project.budget || 0) - totalPaid, color: totalPaid > project.budget ? 'var(--red)' : 'var(--text-primary)' },
                ].map(row => (
                  <div key={row.label} className="flex-between">
                    <span className="text-sm text-secondary">{row.label}</span>
                    <strong style={{ color: row.color }}>{formatCurrency(row.value)}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Latest Activity</div>
            </div>
            {sortBy(interactions.filter(i => i.projectId === id), 'date', 'desc').slice(0, 3).length === 0 ? (
              <div className="text-muted text-sm">No interactions yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {sortBy(interactions.filter(i => i.projectId === id), 'date', 'desc').slice(0, 3).map(i => {
                  const c = contractors.find(x => x.id === i.contractorId)
                  return (
                    <div key={i.id} style={{ fontSize: 13.5 }}>
                      <div style={{ fontWeight: 500 }}>{c?.name || '—'} <span className="text-muted text-xs">({i.type})</span></div>
                      <div className="text-sm text-muted">{truncate(i.summary, 60)}</div>
                      <div className="text-xs text-muted">{formatDateShort(i.date)}</div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'Interactions' && (
        <TabTimeline projectId={id} interactions={interactions} contractors={contractors} navigate={navigate} />
      )}

      {tab === 'Calendar' && (
        <TabCalendar projectId={id} calendarEvents={calendarEvents} contractors={contractors} />
      )}

      {tab === 'Budget' && (
        <BudgetTable projectId={id} />
      )}
    </div>
  )
}

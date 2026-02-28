import React, { useState } from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import Badge from '../common/Badge.jsx'
import Modal from '../common/Modal.jsx'
import EmptyState from '../common/EmptyState.jsx'
import { useToast } from '../common/Toast.jsx'
import { formatDate, formatCurrency, sortBy, formatDateShort } from '../../utils/index.js'
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../../config.js'
import { todayStr } from '../../utils/index.js'

function ProjectForm({ initial = {}, contractors, onSave, onCancel, saving }) {
  const [form, setForm] = useState({
    name: initial.name || '',
    category: initial.category || 'renovation',
    status: initial.status || 'active',
    startDate: initial.startDate || todayStr(),
    targetCompletion: initial.targetCompletion || '',
    budget: initial.budget || '',
    contractorIds: initial.contractorIds || [],
    notes: initial.notes || '',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const toggleContractor = (id) => {
    set('contractorIds', form.contractorIds.includes(id)
      ? form.contractorIds.filter(x => x !== id)
      : [...form.contractorIds, id]
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({ ...form, budget: form.budget ? Number(form.budget) : 0 })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row form-row-2">
        <div className="form-group">
          <label>Project Name *</label>
          <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Kitchen Renovation" required />
        </div>
        <div className="form-group">
          <label>Category</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {PROJECT_CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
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
            {contractors.filter(c => c.status === 'active').map(c => (
              <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={form.contractorIds.includes(c.id)}
                  onChange={() => toggleContractor(c.id)}
                />
                {c.name} <span className="text-muted text-xs">({c.trade})</span>
              </label>
            ))}
          </div>
        </div>
      )}
      <div className="form-group">
        <label>Notes</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any details, decisions, or context…" rows={3} />
      </div>
      <div className="modal-footer" style={{ padding: '12px 0 0', borderTop: '1px solid var(--border)' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving || !form.name.trim()}>
          {saving ? 'Saving…' : initial.id ? 'Save Changes' : 'Add Project'}
        </button>
      </div>
    </form>
  )
}

export default function ProjectsList({ navigate }) {
  const { projects, contractors, interactions, calendarEvents, budgetItems, addProject } = useApp()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [saving, setSaving] = useState(false)

  const filtered = projects
    .filter(p => {
      const q = search.toLowerCase()
      if (q && !p.name.toLowerCase().includes(q) && !p.category.includes(q)) return false
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      return true
    })
    .sort((a, b) => {
      const order = { active: 0, 'on-hold': 1, complete: 2 }
      return (order[a.status] ?? 3) - (order[b.status] ?? 3) || a.name.localeCompare(b.name)
    })

  const handleAdd = async (data) => {
    setSaving(true)
    try {
      const proj = await addProject(data)
      setShowAdd(false)
      toast('Project added!', 'success')
      navigate('project-detail', proj.id)
    } catch (e) {
      toast('Failed to add project', 'error')
    } finally {
      setSaving(false)
    }
  }

  const getBudgetPct = (project) => {
    const items = budgetItems.filter(b => b.projectId === project.id)
    const paid = items.reduce((s, b) => s + (b.paidAmount || 0), 0)
    return project.budget > 0 ? Math.min((paid / project.budget) * 100, 100) : 0
  }

  const getLastContact = (project) => {
    const its = sortBy(interactions.filter(i => i.projectId === project.id), 'date', 'desc')
    return its[0]?.date
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{projects.length} projects — {projects.filter(p => p.status === 'active').length} active</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Project</button>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search projects…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          {PROJECT_STATUSES.map(s => <option key={s} value={s}>{s.replace('-', ' ')}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="🔨"
          title="No projects found"
          body={search || statusFilter !== 'all' ? 'Try adjusting your filters.' : 'Add your first project to get started tracking your home improvements.'}
          action={!search && statusFilter === 'all' && <button className="btn btn-primary" onClick={() => setShowAdd(true)}>Add Your First Project</button>}
        />
      ) : (
        <div className="projects-grid">
          {filtered.map(project => {
            const pct = getBudgetPct(project)
            const lastContact = getLastContact(project)
            const pctCls = pct >= 90 ? 'over' : pct >= 70 ? 'near' : ''
            const eventCount = calendarEvents.filter(e => e.projectId === project.id && e.date >= todayStr()).length

            return (
              <div key={project.id} className="project-card" onClick={() => navigate('project-detail', project.id)}>
                <div className="project-card-header">
                  <div className="project-card-name">{project.name}</div>
                  <Badge label={project.status.replace('-', ' ')} type={project.status} />
                </div>
                <div className="project-card-meta">
                  <Badge label={project.category} type={project.category} />
                  {lastContact && <span>Last contact {formatDateShort(lastContact)}</span>}
                  {eventCount > 0 && <span>📅 {eventCount} upcoming</span>}
                </div>
                {project.notes && (
                  <p className="text-sm text-muted truncate" style={{ marginBottom: 8 }}>{project.notes}</p>
                )}
                {project.targetCompletion && (
                  <div className="text-sm text-muted">Target: {formatDate(project.targetCompletion)}</div>
                )}
                {project.budget > 0 && (
                  <div className="budget-bar-wrap">
                    <div className="budget-bar-label">
                      <span>Budget used</span>
                      <span>{Math.round(pct)}%</span>
                    </div>
                    <div className="budget-bar">
                      <div className={`budget-bar-fill ${pctCls}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {showAdd && (
        <Modal title="Add New Project" onClose={() => setShowAdd(false)} size="lg">
          <ProjectForm
            contractors={contractors}
            onSave={handleAdd}
            onCancel={() => setShowAdd(false)}
            saving={saving}
          />
        </Modal>
      )}
    </div>
  )
}

export { ProjectForm }

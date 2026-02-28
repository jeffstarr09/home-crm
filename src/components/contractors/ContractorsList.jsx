import React, { useState } from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import Badge from '../common/Badge.jsx'
import { StarRating } from '../common/Badge.jsx'
import Modal from '../common/Modal.jsx'
import EmptyState from '../common/EmptyState.jsx'
import { useToast } from '../common/Toast.jsx'
import { CONTRACTOR_STATUSES } from '../../config.js'
import { todayStr } from '../../utils/index.js'

const TRADES = [
  'General Contractor', 'Plumbing', 'Electrical', 'HVAC', 'Roofing',
  'Cabinetry & Millwork', 'Flooring', 'Painting', 'Waterproofing',
  'Masonry', 'Landscaping', 'Cleaning', 'Other',
]

function ContractorForm({ initial = {}, onSave, onCancel, saving }) {
  const [form, setForm] = useState({
    name: initial.name || '',
    company: initial.company || '',
    phone: initial.phone || '',
    email: initial.email || '',
    trade: initial.trade || 'General Contractor',
    rating: initial.rating || 0,
    status: initial.status || 'active',
    notes: initial.notes || '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ ...form, rating: Number(form.rating) })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row form-row-2">
        <div className="form-group">
          <label>Name *</label>
          <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Full name" required />
        </div>
        <div className="form-group">
          <label>Company</label>
          <input value={form.company} onChange={e => set('company', e.target.value)} placeholder="Company name" />
        </div>
      </div>
      <div className="form-row form-row-2">
        <div className="form-group">
          <label>Phone</label>
          <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="(718) 555-0000" />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@example.com" />
        </div>
      </div>
      <div className="form-row form-row-3">
        <div className="form-group">
          <label>Trade / Specialty</label>
          <select value={form.trade} onChange={e => set('trade', e.target.value)}>
            {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Rating (1–5)</label>
          <select value={form.rating} onChange={e => set('rating', e.target.value)}>
            <option value={0}>Not rated</option>
            {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Status</label>
          <select value={form.status} onChange={e => set('status', e.target.value)}>
            {CONTRACTOR_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Notes</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any notes about this contractor — reliability, specialties, how you found them…" rows={3} />
      </div>
      <div className="modal-footer" style={{ padding: '12px 0 0', borderTop: '1px solid var(--border)' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving || !form.name.trim()}>
          {saving ? 'Saving…' : initial.id ? 'Save Changes' : 'Add Contractor'}
        </button>
      </div>
    </form>
  )
}

export default function ContractorsList({ navigate }) {
  const { contractors, interactions, addContractor } = useApp()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [tradeFilter, setTradeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('active')
  const [showAdd, setShowAdd] = useState(false)
  const [saving, setSaving] = useState(false)

  const allTrades = [...new Set(contractors.map(c => c.trade).filter(Boolean))].sort()

  const filtered = contractors.filter(c => {
    const q = search.toLowerCase()
    if (q && !c.name.toLowerCase().includes(q) && !c.company?.toLowerCase().includes(q) && !c.trade?.toLowerCase().includes(q)) return false
    if (tradeFilter !== 'all' && c.trade !== tradeFilter) return false
    if (statusFilter !== 'all' && c.status !== statusFilter) return false
    return true
  }).sort((a, b) => {
    if (a.status !== b.status) return a.status === 'active' ? -1 : 1
    return (b.rating || 0) - (a.rating || 0)
  })

  const handleAdd = async (data) => {
    setSaving(true)
    try {
      const c = await addContractor(data)
      setShowAdd(false)
      toast('Contractor added!', 'success')
      navigate('contractor-detail', c.id)
    } catch (e) {
      toast('Failed to add contractor', 'error')
    } finally {
      setSaving(false)
    }
  }

  const initials = (name) => name?.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2) || '?'

  const getLastContact = (contractorId) => {
    const its = interactions.filter(i => i.contractorId === contractorId).sort((a, b) => b.date > a.date ? 1 : -1)
    return its[0]?.date
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contractors</h1>
          <p className="page-subtitle">{contractors.filter(c => c.status === 'active').length} active · {contractors.length} total</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Contractor</button>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search by name, company, or trade…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={tradeFilter} onChange={e => setTradeFilter(e.target.value)}>
          <option value="all">All Trades</option>
          {allTrades.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="👷"
          title="No contractors found"
          body={search || tradeFilter !== 'all' ? 'Try adjusting your filters.' : 'Add your first contractor to start building your rolodex.'}
          action={!search && tradeFilter === 'all' && <button className="btn btn-primary" onClick={() => setShowAdd(true)}>Add Your First Contractor</button>}
        />
      ) : (
        <div className="contractors-grid">
          {filtered.map(contractor => {
            const lastContact = getLastContact(contractor.id)
            return (
              <div key={contractor.id} className="contractor-card" onClick={() => navigate('contractor-detail', contractor.id)}>
                {contractor.status === 'inactive' && (
                  <div style={{ position: 'absolute', top: 12, right: 12 }}>
                    <Badge label="inactive" type="inactive" />
                  </div>
                )}
                <div className="contractor-card-header">
                  <div className="contractor-card-avatar">{initials(contractor.name)}</div>
                  <div>
                    <div className="contractor-card-name">{contractor.name}</div>
                    <div className="contractor-card-company">{contractor.company}</div>
                  </div>
                </div>
                <div className="contractor-card-trade">{contractor.trade}</div>
                {contractor.rating > 0 && <StarRating rating={contractor.rating} />}
                {lastContact && (
                  <div className="text-xs text-muted" style={{ marginTop: 6 }}>
                    Last contact: {lastContact}
                  </div>
                )}
                <div className="contractor-contacts" onClick={e => e.stopPropagation()}>
                  {contractor.phone && (
                    <a href={`tel:${contractor.phone}`} className="contact-link">📞 Call</a>
                  )}
                  {contractor.email && (
                    <a href={`mailto:${contractor.email}`} className="contact-link">✉ Email</a>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showAdd && (
        <Modal title="Add Contractor" onClose={() => setShowAdd(false)} size="lg">
          <ContractorForm
            onSave={handleAdd}
            onCancel={() => setShowAdd(false)}
            saving={saving}
          />
        </Modal>
      )}
    </div>
  )
}

import React, { useState } from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import Badge from '../common/Badge.jsx'
import EmptyState from '../common/EmptyState.jsx'
import { useToast } from '../common/Toast.jsx'
import { formatCurrency, formatDate, todayStr } from '../../utils/index.js'
import { BUDGET_CATEGORIES, BUDGET_STATUSES } from '../../config.js'

function BudgetForm({ projectId, initial = {}, onSave, onCancel, saving }) {
  const [form, setForm] = useState({
    category: initial.category || 'labor',
    vendor: initial.vendor || '',
    description: initial.description || '',
    quoteAmount: initial.quoteAmount ?? '',
    invoiceAmount: initial.invoiceAmount ?? '',
    paidAmount: initial.paidAmount ?? '',
    date: initial.date || todayStr(),
    status: initial.status || 'quoted',
    notes: initial.notes || '',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      ...form,
      projectId,
      quoteAmount: form.quoteAmount !== '' ? Number(form.quoteAmount) : null,
      invoiceAmount: form.invoiceAmount !== '' ? Number(form.invoiceAmount) : null,
      paidAmount: form.paidAmount !== '' ? Number(form.paidAmount) : null,
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 16, marginBottom: 12 }}>
      <div className="form-row form-row-3">
        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Category</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {BUDGET_CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Vendor</label>
          <input value={form.vendor} onChange={e => set('vendor', e.target.value)} placeholder="Vendor name" />
        </div>
        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Date</label>
          <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
        </div>
      </div>
      <div className="form-group" style={{ marginBottom: 10 }}>
        <label>Description *</label>
        <input value={form.description} onChange={e => set('description', e.target.value)} placeholder="What is this line item for?" required />
      </div>
      <div className="form-row form-row-3">
        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Quote Amount ($)</label>
          <input type="number" min="0" step="0.01" value={form.quoteAmount} onChange={e => set('quoteAmount', e.target.value)} placeholder="0" />
        </div>
        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Invoice Amount ($)</label>
          <input type="number" min="0" step="0.01" value={form.invoiceAmount} onChange={e => set('invoiceAmount', e.target.value)} placeholder="0" />
        </div>
        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Paid Amount ($)</label>
          <input type="number" min="0" step="0.01" value={form.paidAmount} onChange={e => set('paidAmount', e.target.value)} placeholder="0" />
        </div>
      </div>
      <div className="form-row form-row-2">
        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Status</label>
          <select value={form.status} onChange={e => set('status', e.target.value)}>
            {BUDGET_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Notes</label>
          <input value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional notes" />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={saving || !form.description.trim()}>
          {saving ? 'Saving…' : initial.id ? 'Save' : 'Add Line Item'}
        </button>
      </div>
    </form>
  )
}

export default function BudgetTable({ projectId }) {
  const { budgetItems, addBudgetItem, updateBudgetItem } = useApp()
  const toast = useToast()
  const [showAdd, setShowAdd] = useState(false)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)

  const items = budgetItems.filter(b => b.projectId === projectId)
    .sort((a, b) => (a.date || '') > (b.date || '') ? -1 : 1)

  const totals = items.reduce((acc, b) => ({
    quote: acc.quote + (b.quoteAmount || 0),
    invoice: acc.invoice + (b.invoiceAmount || 0),
    paid: acc.paid + (b.paidAmount || 0),
  }), { quote: 0, invoice: 0, paid: 0 })

  const handleAdd = async (data) => {
    setSaving(true)
    try {
      await addBudgetItem(data)
      setShowAdd(false)
      toast('Budget item added', 'success')
    } catch (e) {
      toast('Failed to add budget item', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (data) => {
    setSaving(true)
    try {
      await updateBudgetItem(editId, data)
      setEditId(null)
      toast('Budget item updated', 'success')
    } catch (e) {
      toast('Failed to update', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (items.length === 0 && !showAdd) {
    return (
      <EmptyState
        icon="💰"
        title="No budget items yet"
        body="Track quotes, invoices, and payments for this project."
        action={<button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>Add Line Item</button>}
      />
    )
  }

  return (
    <div>
      <div className="section-header">
        <div />
        <button className="btn btn-secondary btn-sm" onClick={() => { setShowAdd(true); setEditId(null) }}>
          + Add Line Item
        </button>
      </div>

      {showAdd && (
        <BudgetForm
          projectId={projectId}
          onSave={handleAdd}
          onCancel={() => setShowAdd(false)}
          saving={saving}
        />
      )}

      <div className="budget-table-wrap">
        <table className="budget-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Vendor</th>
              <th>Category</th>
              <th style={{ textAlign: 'right' }}>Quoted</th>
              <th style={{ textAlign: 'right' }}>Invoiced</th>
              <th style={{ textAlign: 'right' }}>Paid</th>
              <th>Status</th>
              <th style={{ width: 60 }}></th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <React.Fragment key={item.id}>
                <tr>
                  <td>
                    <div style={{ fontWeight: 500 }}>{item.description}</div>
                    {item.notes && <div className="text-xs text-muted" style={{ marginTop: 2 }}>{item.notes}</div>}
                  </td>
                  <td className="text-secondary">{item.vendor || '—'}</td>
                  <td><Badge label={item.category} type={item.category === 'labor' ? 'active' : item.category === 'permits' ? 'on-hold' : 'complete'} /></td>
                  <td className="amount-cell amount-pending">{formatCurrency(item.quoteAmount)}</td>
                  <td className="amount-cell amount-pending">{formatCurrency(item.invoiceAmount)}</td>
                  <td className="amount-cell amount-paid">{formatCurrency(item.paidAmount)}</td>
                  <td><Badge label={item.status} type={item.status} /></td>
                  <td>
                    <button
                      className="btn-icon"
                      onClick={() => setEditId(editId === item.id ? null : item.id)}
                      title="Edit"
                    >
                      ✏
                    </button>
                  </td>
                </tr>
                {editId === item.id && (
                  <tr>
                    <td colSpan={8} style={{ padding: '8px 0' }}>
                      <BudgetForm
                        projectId={projectId}
                        initial={item}
                        onSave={handleEdit}
                        onCancel={() => setEditId(null)}
                        saving={saving}
                      />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr className="totals-row">
              <td colSpan={3}><strong>TOTALS</strong></td>
              <td className="amount-cell"><strong>{formatCurrency(totals.quote)}</strong></td>
              <td className="amount-cell"><strong>{formatCurrency(totals.invoice)}</strong></td>
              <td className="amount-cell amount-paid"><strong>{formatCurrency(totals.paid)}</strong></td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

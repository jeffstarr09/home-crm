import React, { useState } from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import Modal from '../common/Modal.jsx'
import Badge from '../common/Badge.jsx'
import { useToast } from '../common/Toast.jsx'
import { todayStr } from '../../utils/index.js'
import { EVENT_TYPES, EVENT_COLORS, USERS } from '../../config.js'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

function buildCalendarCells(year, month) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()
  const cells = []

  // Previous month trailing days
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: prevMonthDays - i, current: false, dateStr: null })
  }
  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({ day: d, current: true, dateStr })
  }
  // Fill to 6 rows
  let nextDay = 1
  while (cells.length < 42) {
    cells.push({ day: nextDay++, current: false, dateStr: null })
  }
  return cells
}

function formatTime12(t) {
  if (!t) return ''
  const [h, m] = t.split(':')
  const hr = parseInt(h, 10)
  return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
}

function EventForm({ initial = {}, contractors, projects, currentUser, onSave, onCancel, onDelete, saving }) {
  const [form, setForm] = useState({
    date: initial.date || todayStr(),
    time: initial.time || '',
    title: initial.title || '',
    projectId: initial.projectId || '',
    contractorId: initial.contractorId || '',
    type: initial.type || 'appointment',
    notes: initial.notes || '',
    createdBy: initial.createdBy || currentUser || USERS[0],
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    onSave(form)
  }

  const TYPE_COLORS = {
    appointment: 'var(--blue)',
    deadline: 'var(--red)',
    'follow-up': 'var(--amber)',
    personal: 'var(--green)',
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Type</label>
        <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
          {EVENT_TYPES.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => set('type', t)}
              style={{
                padding: '6px 12px',
                border: `2px solid ${form.type === t ? TYPE_COLORS[t] : 'var(--border)'}`,
                borderRadius: '20px',
                background: form.type === t ? TYPE_COLORS[t] + '18' : 'transparent',
                color: form.type === t ? TYPE_COLORS[t] : 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: 12.5,
                fontWeight: 600,
                transition: 'all 0.15s',
              }}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label>Title *</label>
        <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="What's happening?" required autoFocus />
      </div>

      <div className="form-row form-row-2">
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Time (optional)</label>
          <input type="time" value={form.time} onChange={e => set('time', e.target.value)} />
        </div>
      </div>

      <div className="form-row form-row-2">
        <div className="form-group">
          <label>Project (optional)</label>
          <select value={form.projectId} onChange={e => set('projectId', e.target.value)}>
            <option value="">None</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Contractor (optional)</label>
          <select value={form.contractorId} onChange={e => set('contractorId', e.target.value)}>
            <option value="">None</option>
            {contractors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Notes</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} placeholder="Any additional details…" />
      </div>

      <div className="form-group" style={{ marginBottom: 0 }}>
        <label>Created By</label>
        <div style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          {USERS.map(u => (
            <button
              key={u}
              type="button"
              onClick={() => set('createdBy', u)}
              style={{
                flex: 1, padding: '7px',
                border: 'none',
                background: form.createdBy === u ? 'var(--accent)' : 'transparent',
                color: form.createdBy === u ? '#fff' : 'var(--text-secondary)',
                cursor: 'pointer', fontWeight: 600, fontSize: 13, transition: 'all 0.15s',
              }}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="modal-footer" style={{ padding: '14px 0 0', borderTop: '1px solid var(--border)', marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
        <div>
          {onDelete && (
            <button type="button" className="btn btn-danger btn-sm" onClick={onDelete} disabled={saving}>
              Delete
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving || !form.title.trim()}>
            {saving ? 'Saving…' : initial.id ? 'Save Changes' : 'Add Event'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default function CalendarView({ currentUser }) {
  const { calendarEvents, contractors, projects, addCalendarEvent, updateCalendarEvent, deleteCalendarEvent } = useApp()
  const toast = useToast()
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selectedDate, setSelectedDate] = useState(null)
  const [editEvent, setEditEvent] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const cells = buildCalendarCells(year, month)
  const todayStr_ = todayStr()

  const eventsByDate = calendarEvents.reduce((acc, e) => {
    if (!acc[e.date]) acc[e.date] = []
    acc[e.date].push(e)
    return acc
  }, {})

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
  }
  const goToToday = () => {
    setYear(today.getFullYear())
    setMonth(today.getMonth())
  }

  const handleDayClick = (cell) => {
    if (!cell.dateStr) return
    setSelectedDate(cell.dateStr)
    setEditEvent(null)
    setShowForm(true)
  }

  const handleEventClick = (e, event) => {
    e.stopPropagation()
    setEditEvent(event)
    setSelectedDate(event.date)
    setShowForm(true)
  }

  const handleSave = async (data) => {
    setSaving(true)
    try {
      if (editEvent) {
        await updateCalendarEvent(editEvent.id, data)
        toast('Event updated', 'success')
      } else {
        await addCalendarEvent(data)
        toast('Event added', 'success')
      }
      setShowForm(false)
      setEditEvent(null)
    } catch (e) {
      toast('Failed to save event', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!editEvent) return
    setSaving(true)
    try {
      await deleteCalendarEvent(editEvent.id)
      toast('Event deleted', 'success')
      setShowForm(false)
      setEditEvent(null)
    } catch (e) {
      toast('Failed to delete event', 'error')
    } finally {
      setSaving(false)
    }
  }

  const getChipClass = (type) => `calendar-event-chip chip-${type}`

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-subtitle">Track appointments, deadlines, and follow-ups</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditEvent(null); setSelectedDate(todayStr_); setShowForm(true) }}>
          + Add Event
        </button>
      </div>

      <div className="calendar-container">
        <div className="calendar-header">
          <button className="calendar-nav-btn" onClick={prevMonth}>‹ Prev</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="calendar-month-title">{MONTHS[month]} {year}</span>
            <button
              className="btn btn-secondary btn-xs"
              onClick={goToToday}
              style={{ fontSize: 11.5 }}
            >
              Today
            </button>
          </div>
          <button className="calendar-nav-btn" onClick={nextMonth}>Next ›</button>
        </div>

        {/* Legend */}
        <div style={{ padding: '8px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {EVENT_TYPES.map(t => (
            <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: 'var(--text-muted)' }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: EVENT_COLORS[t], display: 'inline-block' }} />
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </span>
          ))}
        </div>

        <div className="calendar-weekdays">
          {DAYS.map(d => <div key={d} className="calendar-weekday">{d}</div>)}
        </div>

        <div className="calendar-grid">
          {cells.map((cell, idx) => {
            const isToday = cell.dateStr === todayStr_
            const dayEvents = cell.dateStr ? (eventsByDate[cell.dateStr] || []) : []
            const showMax = 3
            const hasMore = dayEvents.length > showMax

            return (
              <div
                key={idx}
                className={`calendar-cell ${!cell.current ? 'empty' : ''} ${isToday ? 'today' : ''}`}
                onClick={() => cell.current && handleDayClick(cell)}
              >
                <div className={`calendar-day-num ${!cell.current ? 'other-month' : ''}`}>
                  {cell.day}
                </div>
                {dayEvents.slice(0, showMax).map(event => (
                  <div
                    key={event.id}
                    className={getChipClass(event.type)}
                    style={{ background: EVENT_COLORS[event.type] + '22', color: EVENT_COLORS[event.type] }}
                    onClick={(e) => handleEventClick(e, event)}
                    title={event.title}
                  >
                    {event.time ? formatTime12(event.time) + ' ' : ''}{event.title}
                  </div>
                ))}
                {hasMore && (
                  <div className="calendar-more">+{dayEvents.length - showMax} more</div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming events list */}
      <div style={{ marginTop: 24 }}>
        <div className="section-header">
          <div className="section-title">Upcoming This Month</div>
        </div>
        {(() => {
          const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`
          const monthEvents = calendarEvents
            .filter(e => e.date && e.date.startsWith(monthStr) && e.date >= todayStr_)
            .sort((a, b) => a.date > b.date ? 1 : -1)

          if (monthEvents.length === 0) {
            return <div className="text-muted text-sm">No upcoming events this month.</div>
          }

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {monthEvents.map(event => {
                const contractor = contractors.find(c => c.id === event.contractorId)
                const project = projects.find(p => p.id === event.projectId)
                const color = EVENT_COLORS[event.type] || '#64748b'
                return (
                  <div
                    key={event.id}
                    className="card card-sm"
                    style={{ borderLeft: `3px solid ${color}`, cursor: 'pointer' }}
                    onClick={() => { setEditEvent(event); setSelectedDate(event.date); setShowForm(true) }}
                  >
                    <div className="flex-between">
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>
                          {event.date} {event.time ? `· ${formatTime12(event.time)}` : ''}
                        </div>
                        <div style={{ fontSize: 13.5, color: 'var(--text-primary)', marginTop: 2 }}>{event.title}</div>
                        {(contractor || project) && (
                          <div className="text-xs text-muted" style={{ marginTop: 3 }}>
                            {contractor?.name}{contractor && project ? ' · ' : ''}{project?.name}
                          </div>
                        )}
                      </div>
                      <Badge label={event.type} type={event.type} />
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })()}
      </div>

      {showForm && (
        <Modal
          title={editEvent ? 'Edit Event' : `Add Event${selectedDate ? ` — ${selectedDate}` : ''}`}
          onClose={() => { setShowForm(false); setEditEvent(null) }}
          size="lg"
        >
          <EventForm
            initial={editEvent ? editEvent : { date: selectedDate || todayStr_ }}
            contractors={contractors}
            projects={projects}
            currentUser={currentUser}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditEvent(null) }}
            onDelete={editEvent ? handleDelete : null}
            saving={saving}
          />
        </Modal>
      )}
    </div>
  )
}

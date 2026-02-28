import React from 'react'
import { useApp } from '../../contexts/AppContext.jsx'
import Badge from '../common/Badge.jsx'
import EmptyState from '../common/EmptyState.jsx'
import { formatDate, formatDateShort, formatCurrency, isDueWithin, isOverdue, isDueToday, sortBy, truncate, relativeDate } from '../../utils/index.js'
import { EVENT_COLORS } from '../../config.js'

const INTERACTION_ICONS = { call: '📞', email: '✉️', 'in-person': '🤝', text: '💬' }

function UpcomingEvents({ events, contractors, projects, navigate }) {
  const upcoming = sortBy(
    events.filter(e => isDueWithin(e.date, 7)),
    'date', 'asc'
  ).slice(0, 6)

  if (upcoming.length === 0) {
    return <EmptyState icon="📅" title="No upcoming events" body="Add events to your calendar to see them here." />
  }

  return (
    <div>
      {upcoming.map(event => {
        const d = new Date(event.date + 'T00:00:00')
        const month = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
        const day = d.getDate()
        const project = projects.find(p => p.id === event.projectId)
        const color = EVENT_COLORS[event.type] || '#64748b'
        return (
          <div key={event.id} className="event-item" onClick={() => navigate('calendar')}>
            <div className="event-date-chip" style={{ background: color + '18', color }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: 'inherit' }}>{day}</span>
              {month}
            </div>
            <div className="event-info">
              <div className="event-title">{event.title}</div>
              <div className="event-sub">
                {event.time ? `${formatTime12(event.time)} · ` : ''}
                {project?.name || ''}
                {event.time || project ? '' : relativeDate(event.date)}
              </div>
            </div>
            <span className={`badge badge-${event.type}`} style={{ flexShrink: 0, alignSelf: 'center' }}>
              {event.type}
            </span>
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

function OverdueItems({ interactions, contractors, projects }) {
  const overdue = interactions
    .filter(i => i.nextStep && isOverdue(i.nextStepDate || '') || false)
    .slice(0, 3)

  const withNextStep = interactions
    .filter(i => i.nextStep)
    .sort((a, b) => (b.date > a.date ? 1 : -1))
    .slice(0, 5)

  if (withNextStep.length === 0) {
    return <div className="text-muted text-sm" style={{ padding: '12px 0' }}>No pending next steps.</div>
  }

  return (
    <div>
      {withNextStep.map(i => {
        const contractor = contractors.find(c => c.id === i.contractorId)
        const project = projects.find(p => p.id === i.projectId)
        return (
          <div key={i.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 12, marginTop: 1 }}>→</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13.5, color: 'var(--text-primary)', fontWeight: 500 }}>
                {truncate(i.nextStep, 70)}
              </div>
              <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                {contractor?.name}{project ? ` · ${project.name}` : ''} · {formatDateShort(i.date)}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function ActiveProjectCards({ projects, interactions, calendarEvents, navigate }) {
  const active = projects.filter(p => p.status === 'active')

  if (active.length === 0) {
    return (
      <EmptyState
        icon="🔨"
        title="No active projects"
        body="Start your first project to track progress, contractors, and budget."
        action={<button className="btn btn-primary" onClick={() => navigate('projects')}>Add Project</button>}
      />
    )
  }

  return (
    <div className="projects-grid">
      {active.map(project => {
        const projectInteractions = interactions.filter(i => i.projectId === project.id)
        const lastInteraction = sortBy(projectInteractions, 'date', 'desc')[0]
        const nextEvent = sortBy(
          calendarEvents.filter(e => e.projectId === project.id && e.date >= new Date().toISOString().split('T')[0]),
          'date', 'asc'
        )[0]

        return (
          <div key={project.id} className="project-card" onClick={() => navigate('project-detail', project.id)}>
            <div className="project-card-header">
              <div className="project-card-name">{project.name}</div>
              <Badge label={project.status.replace('-', ' ')} type={project.status} />
            </div>
            <div className="project-card-meta">
              <Badge label={project.category} type={project.category} />
              {lastInteraction && (
                <span>Last contact: {formatDateShort(lastInteraction.date)}</span>
              )}
            </div>
            {nextEvent && (
              <div className="text-sm text-muted" style={{ marginTop: 6 }}>
                <span style={{ color: EVENT_COLORS[nextEvent.type] }}>●</span>{' '}
                {truncate(nextEvent.title, 40)} — {relativeDate(nextEvent.date)}
              </div>
            )}
            {project.budget > 0 && (
              <BudgetMini projectId={project.id} budget={project.budget} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function BudgetMini({ projectId, budget }) {
  const { budgetItems } = useApp()
  const items = budgetItems.filter(b => b.projectId === projectId)
  const spent = items.reduce((sum, b) => sum + (b.paidAmount || 0), 0)
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0
  const cls = pct >= 90 ? 'over' : pct >= 70 ? 'near' : ''

  return (
    <div className="budget-bar-wrap">
      <div className="budget-bar-label">
        <span>Budget used</span>
        <span>{formatCurrency(spent)} / {formatCurrency(budget)}</span>
      </div>
      <div className="budget-bar">
        <div className={`budget-bar-fill ${cls}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function RecentActivity({ interactions, contractors, projects, navigate, openLogger }) {
  const recent = sortBy(interactions, 'date', 'desc').slice(0, 10)

  if (recent.length === 0) {
    return (
      <EmptyState
        icon="💬"
        title="No interactions yet"
        body="Log your first contractor call, email, or visit to start tracking."
        action={<button className="btn btn-primary" onClick={() => openLogger()}>Log Interaction</button>}
      />
    )
  }

  const dotColors = { call: '#3b82f6', email: '#7c3aed', 'in-person': '#16a34a', text: '#d97706' }

  return (
    <div className="activity-feed">
      {recent.map(item => {
        const contractor = contractors.find(c => c.id === item.contractorId)
        const project = projects.find(p => p.id === item.projectId)
        return (
          <div key={item.id} className="activity-item" onClick={() => item.projectId && navigate('project-detail', item.projectId)}>
            <div className="activity-dot" style={{ background: dotColors[item.type] || '#94a3b8' }} />
            <div className="activity-content">
              <div className="activity-text">
                <strong>{contractor?.name || 'Unknown'}</strong> — {truncate(item.summary, 80)}
              </div>
              <div className="activity-meta">
                <span>{INTERACTION_ICONS[item.type]} {item.type}</span>
                {project && <span>· {project.name}</span>}
                <span>· {formatDateShort(item.date)}</span>
                <span>· {item.loggedBy}</span>
                {item.source === 'auto-email' && <Badge label="auto" type="auto-email" />}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function Dashboard({ navigate, openLogger }) {
  const { projects, contractors, interactions, calendarEvents, loading } = useApp()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        Loading your home dashboard…
      </div>
    )
  }

  const activeProjects = projects.filter(p => p.status === 'active').length
  const totalContractors = contractors.filter(c => c.status === 'active').length
  const upcomingEvents = calendarEvents.filter(e => isDueWithin(e.date, 7)).length
  const pendingNextSteps = interactions.filter(i => i.nextStep).length

  return (
    <div>
      {/* Stats row */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-label">Active Projects</div>
          <div className="stat-card-value">{activeProjects}</div>
          <div className="stat-card-sub">{projects.length} total</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Active Contractors</div>
          <div className="stat-card-value">{totalContractors}</div>
          <div className="stat-card-sub">{contractors.length} in rolodex</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Events This Week</div>
          <div className="stat-card-value">{upcomingEvents}</div>
          <div className="stat-card-sub">next 7 days</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Pending Next Steps</div>
          <div className="stat-card-value">{pendingNextSteps}</div>
          <div className="stat-card-sub">across all projects</div>
        </div>
      </div>

      {/* Hero: Upcoming + Next Steps */}
      <div className="dashboard-hero">
        <div className="snapshot-section">
          <div className="snapshot-title">📅 Upcoming — Next 7 Days</div>
          <UpcomingEvents events={calendarEvents} contractors={contractors} projects={projects} navigate={navigate} />
        </div>
        <div className="snapshot-section">
          <div className="snapshot-title">→ Open Next Steps</div>
          <OverdueItems interactions={interactions} contractors={contractors} projects={projects} />
        </div>
      </div>

      {/* Active Projects */}
      <div style={{ marginBottom: 24 }}>
        <div className="section-header">
          <div className="section-title">Active Projects</div>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('projects')}>All Projects →</button>
        </div>
        <ActiveProjectCards
          projects={projects}
          interactions={interactions}
          calendarEvents={calendarEvents}
          navigate={navigate}
        />
      </div>

      {/* Recent Activity */}
      <div>
        <div className="section-header">
          <div className="section-title">Recent Activity</div>
          <button className="btn btn-secondary btn-sm" onClick={() => openLogger()}>+ Log Interaction</button>
        </div>
        <div className="card" style={{ padding: 0 }}>
          <RecentActivity
            interactions={interactions}
            contractors={contractors}
            projects={projects}
            navigate={navigate}
            openLogger={openLogger}
          />
        </div>
      </div>
    </div>
  )
}

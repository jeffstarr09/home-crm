import React, { useState, useEffect } from 'react'
import { AppProvider } from './contexts/AppContext.jsx'
import { ToastProvider } from './components/common/Toast.jsx'
import PasswordGate from './components/auth/PasswordGate.jsx'
import Layout from './components/layout/Layout.jsx'
import Dashboard from './components/dashboard/Dashboard.jsx'
import ProjectsList from './components/projects/ProjectsList.jsx'
import ProjectDetail from './components/projects/ProjectDetail.jsx'
import ContractorsList from './components/contractors/ContractorsList.jsx'
import ContractorDetail from './components/contractors/ContractorDetail.jsx'
import CalendarView from './components/calendar/CalendarView.jsx'
import Settings from './components/settings/Settings.jsx'
import InteractionLogger from './components/interactions/InteractionLogger.jsx'
import { APP_PASSWORD, USERS } from './config.js'

const AUTH_KEY = 'home-crm-auth'

function AppInner() {
  const [view, setView] = useState('dashboard')
  const [selectedId, setSelectedId] = useState(null)
  const [currentUser, setCurrentUser] = useState(
    () => localStorage.getItem('home-crm-user') || USERS[0]
  )
  const [loggerOpen, setLoggerOpen] = useState(false)
  const [loggerDefaults, setLoggerDefaults] = useState({})

  const navigate = (newView, id = null) => {
    setView(newView)
    setSelectedId(id)
    window.scrollTo(0, 0)
  }

  const openLogger = (defaults = {}) => {
    setLoggerDefaults(defaults)
    setLoggerOpen(true)
  }

  const handleUserChange = (user) => {
    setCurrentUser(user)
    localStorage.setItem('home-crm-user', user)
  }

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard navigate={navigate} openLogger={openLogger} />
      case 'projects':
        return <ProjectsList navigate={navigate} />
      case 'project-detail':
        return <ProjectDetail id={selectedId} navigate={navigate} openLogger={openLogger} />
      case 'contractors':
        return <ContractorsList navigate={navigate} />
      case 'contractor-detail':
        return <ContractorDetail id={selectedId} navigate={navigate} openLogger={openLogger} />
      case 'calendar':
        return <CalendarView currentUser={currentUser} />
      case 'settings':
        return <Settings />
      default:
        return <Dashboard navigate={navigate} openLogger={openLogger} />
    }
  }

  return (
    <>
      <Layout
        view={view}
        navigate={navigate}
        currentUser={currentUser}
        setCurrentUser={handleUserChange}
        openLogger={openLogger}
      >
        {renderView()}
      </Layout>

      {loggerOpen && (
        <InteractionLogger
          defaults={loggerDefaults}
          currentUser={currentUser}
          onClose={() => setLoggerOpen(false)}
        />
      )}
    </>
  )
}

export default function App() {
  const [authed, setAuthed] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem(AUTH_KEY) === 'true') {
      setAuthed(true)
    }
  }, [])

  const handleAuth = (password) => {
    if (password === APP_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, 'true')
      setAuthed(true)
      return true
    }
    return false
  }

  if (!authed) {
    return <PasswordGate onAuth={handleAuth} />
  }

  return (
    <ToastProvider>
      <AppProvider>
        <AppInner />
      </AppProvider>
    </ToastProvider>
  )
}

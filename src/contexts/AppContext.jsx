import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import * as api from '../api/index.js'

const AppContext = createContext(null)

const initialState = {
  projects: [],
  contractors: [],
  interactions: [],
  calendarEvents: [],
  budgetItems: [],
  loading: true,
  error: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_DATA':
      return { ...state, ...action.payload, loading: false, error: null }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }

    case 'ADD_PROJECT':
      return { ...state, projects: [...state.projects, action.payload] }
    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map(p => p.id === action.payload.id ? { ...p, ...action.payload } : p),
      }

    case 'ADD_CONTRACTOR':
      return { ...state, contractors: [...state.contractors, action.payload] }
    case 'UPDATE_CONTRACTOR':
      return {
        ...state,
        contractors: state.contractors.map(c => c.id === action.payload.id ? { ...c, ...action.payload } : c),
      }

    case 'ADD_INTERACTION':
      return { ...state, interactions: [action.payload, ...state.interactions] }

    case 'ADD_CALENDAR_EVENT':
      return { ...state, calendarEvents: [...state.calendarEvents, action.payload] }
    case 'UPDATE_CALENDAR_EVENT':
      return {
        ...state,
        calendarEvents: state.calendarEvents.map(e => e.id === action.payload.id ? { ...e, ...action.payload } : e),
      }
    case 'DELETE_CALENDAR_EVENT':
      return { ...state, calendarEvents: state.calendarEvents.filter(e => e.id !== action.payload) }

    case 'ADD_BUDGET_ITEM':
      return { ...state, budgetItems: [...state.budgetItems, action.payload] }
    case 'UPDATE_BUDGET_ITEM':
      return {
        ...state,
        budgetItems: state.budgetItems.map(b => b.id === action.payload.id ? { ...b, ...action.payload } : b),
      }

    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const loadData = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const data = await api.getAllData()
      dispatch({ type: 'SET_DATA', payload: data })
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Projects
  const addProject = useCallback(async (data) => {
    const item = await api.addProject(data)
    dispatch({ type: 'ADD_PROJECT', payload: item })
    return item
  }, [])

  const updateProject = useCallback(async (id, data) => {
    dispatch({ type: 'UPDATE_PROJECT', payload: { id, ...data } })
    api.updateProject(id, data).catch(console.error) // optimistic
  }, [])

  // Contractors
  const addContractor = useCallback(async (data) => {
    const item = await api.addContractor(data)
    dispatch({ type: 'ADD_CONTRACTOR', payload: item })
    return item
  }, [])

  const updateContractor = useCallback(async (id, data) => {
    dispatch({ type: 'UPDATE_CONTRACTOR', payload: { id, ...data } })
    api.updateContractor(id, data).catch(console.error)
  }, [])

  // Interactions
  const addInteraction = useCallback(async (data) => {
    const item = await api.addInteraction(data)
    dispatch({ type: 'ADD_INTERACTION', payload: item })
    return item
  }, [])

  // Calendar Events
  const addCalendarEvent = useCallback(async (data) => {
    const item = await api.addCalendarEvent(data)
    dispatch({ type: 'ADD_CALENDAR_EVENT', payload: item })
    return item
  }, [])

  const updateCalendarEvent = useCallback(async (id, data) => {
    dispatch({ type: 'UPDATE_CALENDAR_EVENT', payload: { id, ...data } })
    api.updateCalendarEvent(id, data).catch(console.error)
  }, [])

  const deleteCalendarEvent = useCallback(async (id) => {
    dispatch({ type: 'DELETE_CALENDAR_EVENT', payload: id })
    api.deleteCalendarEvent(id).catch(console.error)
  }, [])

  // Budget
  const addBudgetItem = useCallback(async (data) => {
    const item = await api.addBudgetItem(data)
    dispatch({ type: 'ADD_BUDGET_ITEM', payload: item })
    return item
  }, [])

  const updateBudgetItem = useCallback(async (id, data) => {
    dispatch({ type: 'UPDATE_BUDGET_ITEM', payload: { id, ...data } })
    api.updateBudgetItem(id, data).catch(console.error)
  }, [])

  // Settings
  const resetToSampleData = useCallback(async () => {
    const data = api.resetToSampleData()
    dispatch({ type: 'SET_DATA', payload: data })
  }, [])

  const clearAllData = useCallback(async () => {
    const data = api.clearAllData()
    dispatch({ type: 'SET_DATA', payload: data })
  }, [])

  const value = {
    ...state,
    loadData,
    addProject,
    updateProject,
    addContractor,
    updateContractor,
    addInteraction,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    addBudgetItem,
    updateBudgetItem,
    resetToSampleData,
    clearAllData,
    // Helpers
    getProject: (id) => state.projects.find(p => p.id === id),
    getContractor: (id) => state.contractors.find(c => c.id === id),
    getProjectInteractions: (id) => state.interactions.filter(i => i.projectId === id),
    getContractorInteractions: (id) => state.interactions.filter(i => i.contractorId === id),
    getProjectEvents: (id) => state.calendarEvents.filter(e => e.projectId === id),
    getProjectBudget: (id) => state.budgetItems.filter(b => b.projectId === id),
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

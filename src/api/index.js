import { APPS_SCRIPT_URL } from '../config.js'
import {
  sampleProjects,
  sampleContractors,
  sampleInteractions,
  sampleCalendarEvents,
  sampleBudgetItems,
} from '../data/sampleData.js'
import { generateId } from '../utils/index.js'

const STORAGE_KEY = 'home-crm-data'

function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (_) {}
  return null
}

function saveStorage(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function getLocalData() {
  let data = loadStorage()
  if (!data) {
    data = {
      projects: sampleProjects,
      contractors: sampleContractors,
      interactions: sampleInteractions,
      calendarEvents: sampleCalendarEvents,
      budgetItems: sampleBudgetItems,
    }
    saveStorage(data)
  }
  return data
}

// Local CRUD helpers
function localGet(entity) {
  return getLocalData()[entity] || []
}

function localAdd(entity, item) {
  const data = getLocalData()
  data[entity] = [...(data[entity] || []), item]
  saveStorage(data)
  return item
}

function localUpdate(entity, id, updates) {
  const data = getLocalData()
  data[entity] = (data[entity] || []).map(item =>
    item.id === id ? { ...item, ...updates } : item
  )
  saveStorage(data)
  return data[entity].find(i => i.id === id)
}

function localDelete(entity, id) {
  const data = getLocalData()
  data[entity] = (data[entity] || []).filter(item => item.id !== id)
  saveStorage(data)
}

function localReset() {
  const fresh = {
    projects: sampleProjects,
    contractors: sampleContractors,
    interactions: sampleInteractions,
    calendarEvents: sampleCalendarEvents,
    budgetItems: sampleBudgetItems,
  }
  saveStorage(fresh)
  return fresh
}

function localClear() {
  const empty = { projects: [], contractors: [], interactions: [], calendarEvents: [], budgetItems: [] }
  saveStorage(empty)
  return empty
}

// Remote API call
async function remoteCall(action, params = {}) {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...params }),
  })
  const json = await res.json()
  if (!json.success) throw new Error(json.error || 'API error')
  return json.data
}

// Unified API interface
const useRemote = Boolean(APPS_SCRIPT_URL)

export async function getAllData() {
  if (useRemote) {
    const [projects, contractors, interactions, calendarEvents, budgetItems] = await Promise.all([
      remoteCall('getProjects'),
      remoteCall('getContractors'),
      remoteCall('getInteractions'),
      remoteCall('getCalendarEvents'),
      remoteCall('getBudget'),
    ])
    return { projects, contractors, interactions, calendarEvents, budgetItems }
  }
  return getLocalData()
}

// Projects
export async function addProject(data) {
  const item = { id: generateId('P'), ...data }
  if (useRemote) return remoteCall('addProject', item)
  return localAdd('projects', item)
}

export async function updateProject(id, data) {
  if (useRemote) return remoteCall('updateProject', { id, ...data })
  return localUpdate('projects', id, data)
}

// Contractors
export async function addContractor(data) {
  const item = { id: generateId('C'), ...data }
  if (useRemote) return remoteCall('addContractor', item)
  return localAdd('contractors', item)
}

export async function updateContractor(id, data) {
  if (useRemote) return remoteCall('updateContractor', { id, ...data })
  return localUpdate('contractors', id, data)
}

// Interactions
export async function addInteraction(data) {
  const item = { id: generateId('I'), ...data }
  if (useRemote) return remoteCall('addInteraction', item)
  return localAdd('interactions', item)
}

// Calendar Events
export async function addCalendarEvent(data) {
  const item = { id: generateId('E'), ...data }
  if (useRemote) return remoteCall('addCalendarEvent', item)
  return localAdd('calendarEvents', item)
}

export async function updateCalendarEvent(id, data) {
  if (useRemote) return remoteCall('updateCalendarEvent', { id, ...data })
  return localUpdate('calendarEvents', id, data)
}

export async function deleteCalendarEvent(id) {
  if (useRemote) return remoteCall('deleteCalendarEvent', { id })
  return localDelete('calendarEvents', id)
}

// Budget
export async function addBudgetItem(data) {
  const item = { id: generateId('B'), ...data }
  if (useRemote) return remoteCall('addBudgetItem', item)
  return localAdd('budgetItems', item)
}

export async function updateBudgetItem(id, data) {
  if (useRemote) return remoteCall('updateBudgetItem', { id, ...data })
  return localUpdate('budgetItems', id, data)
}

// Settings
export function resetToSampleData() {
  return localReset()
}

export function clearAllData() {
  return localClear()
}

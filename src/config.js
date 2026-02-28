export const APP_PASSWORD = import.meta.env.VITE_APP_PASSWORD || 'brownstone2024'
export const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || ''
export const APP_NAME = 'Home CRM'
export const USERS = ['Jeff', 'Alexandra']

export const PROJECT_CATEGORIES = ['renovation', 'repair', 'maintenance', 'other']
export const PROJECT_STATUSES = ['active', 'on-hold', 'complete']
export const INTERACTION_TYPES = ['call', 'email', 'in-person', 'text']
export const EVENT_TYPES = ['appointment', 'deadline', 'follow-up', 'personal']
export const BUDGET_CATEGORIES = ['labor', 'materials', 'permits', 'other']
export const BUDGET_STATUSES = ['quoted', 'invoiced', 'paid']
export const CONTRACTOR_STATUSES = ['active', 'inactive']

export const EVENT_COLORS = {
  appointment: '#3b82f6',
  deadline: '#ef4444',
  'follow-up': '#f59e0b',
  personal: '#22c55e',
}

export const STATUS_COLORS = {
  active: { bg: '#dcfce7', text: '#15803d' },
  'on-hold': { bg: '#fef9c3', text: '#854d0e' },
  complete: { bg: '#dbeafe', text: '#1d4ed8' },
  inactive: { bg: '#f1f5f9', text: '#64748b' },
  quoted: { bg: '#fef9c3', text: '#854d0e' },
  invoiced: { bg: '#fed7aa', text: '#9a3412' },
  paid: { bg: '#dcfce7', text: '#15803d' },
}

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatTime(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDateTime(date: Date | string): string {
  return `${formatDate(date)} ${formatTime(date)}`
}

export function getRelativeTime(date: Date | string): string {
  const now = new Date()
  const d = new Date(date)
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(date)
}

export function getRiskLevel(risk: number): 'low' | 'moderate' | 'high' | 'critical' {
  if (risk < 20) return 'low'
  if (risk < 40) return 'moderate'
  if (risk < 60) return 'high'
  return 'critical'
}

export function getRiskColor(risk: number): string {
  const level = getRiskLevel(risk)
  switch (level) {
    case 'low':
      return '#4caf50'
    case 'moderate':
      return '#ffd54f'
    case 'high':
      return '#ff8a65'
    case 'critical':
      return '#ff1744'
  }
}

export function getRiskBgClass(risk: number): string {
  const level = getRiskLevel(risk)
  switch (level) {
    case 'low':
      return 'bg-success-green'
    case 'moderate':
      return 'bg-warning-orange'
    case 'high':
      return 'bg-warning-orange'
    case 'critical':
      return 'bg-critical-red'
  }
}

export function generatePatientId(): string {
  return `P${Math.random().toString(36).substring(2, 8).toUpperCase()}`
}

export function generateMRN(): string {
  return `MRN${Math.floor(Math.random() * 9000000 + 1000000)}`
}

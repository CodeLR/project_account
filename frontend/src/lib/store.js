import { useCallback, useSyncExternalStore } from 'react'

// Temporary browser storage for comments, meetings and presets until the backend has endpoints for them
const listeners = new Set()
const cache = new Map()

function read(key) {
  if (!cache.has(key)) {
    try {
      cache.set(key, JSON.parse(localStorage.getItem(key)) ?? [])
    } catch {
      cache.set(key, [])
    }
  }
  return cache.get(key)
}

function write(key, value) {
  cache.set(key, value)
  localStorage.setItem(key, JSON.stringify(value))
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useStoredList(key) {
  const value = useSyncExternalStore(subscribe, () => read(key))
  const update = useCallback((fn) => write(key, fn(read(key))), [key])
  return [value, update]
}

export const uid = () => crypto.randomUUID()

export const pad = (n) => String(n).padStart(2, '0')
export const toDayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

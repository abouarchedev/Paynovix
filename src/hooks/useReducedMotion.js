import { useSyncExternalStore } from 'react'

const preference = '(prefers-reduced-motion: reduce)'
function subscribe(onChange) {
  const query = window.matchMedia(preference)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
function snapshot() {
  return window.matchMedia(preference).matches
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, snapshot)
}

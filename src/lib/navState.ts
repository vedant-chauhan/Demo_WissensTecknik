import { useSyncExternalStore } from 'react'

/** Tiny shared store so sticky sub-bars can follow the auto-hiding navbar. */
let hidden = false
const subs = new Set<() => void>()

export function setNavHidden(v: boolean) {
  if (v === hidden) return
  hidden = v
  subs.forEach((s) => s())
}

export function useNavHidden() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => hidden,
  )
}

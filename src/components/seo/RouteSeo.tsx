import { useMatches } from 'react-router-dom'

import Seo from './Seo'

export type RouteSeoHandle = {
  seo?: {
    title?: string
    description?: string
    noindex?: boolean
  }
}

/**
 * Applies the `handle.seo` of the deepest matching route. Routes whose content
 * comes from the database (places, states) leave `handle.seo` unset and render
 * their own <Seo /> once their data has loaded.
 */
export default function RouteSeo() {
  const matches = useMatches()
  const match = [...matches].reverse().find((m) => (m.handle as RouteSeoHandle | undefined)?.seo)
  const seo = (match?.handle as RouteSeoHandle | undefined)?.seo
  if (!seo) return null
  return <Seo {...seo} />
}

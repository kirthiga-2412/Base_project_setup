import '@tanstack/react-query'

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: QueryMeta
    mutationMeta: QueryMeta
  }
}

interface QueryMeta extends Record<string, unknown> {
  /** Set to true when the feature already shows this error itself (e.g. inline form errors). */
  skipErrorToast?: boolean
}

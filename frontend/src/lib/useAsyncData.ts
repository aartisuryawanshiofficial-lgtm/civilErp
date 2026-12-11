import { useCallback, useEffect, useState, type DependencyList } from 'react'

interface AsyncDataResult<T> {
  data: T
  loading: boolean
  error: string | null
  reload: () => void
  setData: React.Dispatch<React.SetStateAction<T>>
}

// Direct replacement for the old `version` counter + useMemo(() => listX(...),
// [firm, version]) pattern used across every list page, now that the lib
// functions are real async API calls instead of synchronous localStorage reads.
export function useAsyncData<T>(fetcher: () => Promise<T>, deps: DependencyList, fallback: T): AsyncDataResult<T> {
  const [data, setData] = useState<T>(fallback)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetcher()
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { data, loading, error, reload, setData }
}

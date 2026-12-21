import { useCallback, useEffect, useState } from 'react'

export function useApi(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    setState((previous) => ({ ...previous, loading: true, error: null }))

    Promise.resolve()
      .then(() => loader({ signal: controller.signal }))
      .then((data) => {
        if (active) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (!active || error.name === 'AbortError') return
        setState({ data: null, loading: false, error })
      })

    return () => {
      active = false
      controller.abort()
    }
    
  }, [...deps, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return { ...state, retry }
}

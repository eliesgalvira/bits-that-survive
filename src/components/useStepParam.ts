import { useSearchParams } from 'react-router-dom'

/**
 * A step number kept in the URL query (`?key=3`), so a shared link opens on
 * the same step. Updates replace the history entry instead of adding one.
 */
export function useStepParam(
  key: string,
  count: number,
): [number, (n: number) => void] {
  const [params, setParams] = useSearchParams()
  const raw = Number(params.get(key) ?? '1')
  const step = Number.isInteger(raw) ? Math.min(Math.max(raw, 1), count) : 1
  const setStep = (n: number) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (n <= 1) next.delete(key)
        else next.set(key, String(n))
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }
  return [step, setStep]
}

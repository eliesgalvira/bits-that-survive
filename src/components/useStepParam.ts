import { useLocation, useNavigate } from 'react-router-dom'

/** Change the shared figure state without losing the current section anchor. */
export function useLessonParam(
  key: string,
  initial: string,
): [string, (value: string) => void] {
  const { search, hash } = useLocation()
  const navigate = useNavigate()
  const value = new URLSearchParams(search).get(key) ?? initial
  const update = (next: string) => {
    const params = new URLSearchParams(search)
    if (next === initial) params.delete(key)
    else params.set(key, next)
    void navigate(
      { search: params.toString(), hash },
      { replace: true, preventScrollReset: true },
    )
  }
  return [value, update]
}

export function useStepParam(
  key: string,
  count: number,
): [number, (n: number) => void] {
  const [value, update] = useLessonParam(key, '1')
  const raw = Number(value)
  const step = Number.isInteger(raw) ? Math.min(Math.max(raw, 1), count) : 1
  return [step, (n) => update(String(n))]
}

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

/**
 * Several values that change together, such as a source and the step reached
 * on it. One navigation writes them all, so none is lost to a stale URL.
 */
export function useLessonParams<K extends string>(
  initial: Readonly<Record<K, string>>,
): [Record<K, string>, (next: Partial<Record<K, string>>) => void] {
  const { search, hash } = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(search)
  const values: Record<K, string> = { ...initial }
  for (const key in initial) values[key] = params.get(key) ?? initial[key]
  const update = (next: Partial<Record<K, string>>) => {
    const target = new URLSearchParams(search)
    for (const key in next) {
      const value = next[key]
      if (value === undefined || value === initial[key]) target.delete(key)
      else target.set(key, value)
    }
    void navigate(
      { search: target.toString(), hash },
      { replace: true, preventScrollReset: true },
    )
  }
  return [values, update]
}

/** A step number read from a URL value, held inside 1..count. */
export function clampStep(value: string, count: number): number {
  const raw = Number(value)
  return Number.isInteger(raw) ? Math.min(Math.max(raw, 1), count) : 1
}

export function useStepParam(
  key: string,
  count: number,
): [number, (n: number) => void] {
  const [value, update] = useLessonParam(key, '1')
  return [clampStep(value, count), (n) => update(String(n))]
}

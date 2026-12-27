import { Choice, Readouts } from '@/components/controls.tsx'
import { Figure } from '@/components/Section.tsx'
import { useLessonParam } from '@/components/useStepParam.ts'
import { packingRadius, patternsOfWeight } from '@/domain/block-code.ts'
import { cn } from '@/lib/cn.ts'

type Entry = {
  readonly label: string
  readonly n: number
  readonly k: number
  readonly q: number
  readonly d: number
}

const CODES: Record<string, Entry> = {
  hamming: { label: 'Hamming (7,4)', n: 7, k: 4, q: 2, d: 3 },
  hamming4: { label: 'Hamming (15,11)', n: 15, k: 11, q: 2, d: 3 },
  short: { label: 'Shortened (6,3)', n: 6, k: 3, q: 2, d: 3 },
  extended: { label: 'Extended (8,4)', n: 8, k: 4, q: 2, d: 4 },
  repeat: { label: '5 copies (5,1)', n: 5, k: 1, q: 2, d: 5 },
  golay: { label: 'Golay (23,12)', n: 23, k: 12, q: 2, d: 7 },
  ternary: { label: 'Ternary Golay (11,6)', n: 11, k: 6, q: 3, d: 5 },
}

const FILLS = ['bg-ink', 'bg-known', 'bg-gold', 'bg-focus']

export function SyndromeBudget() {
  const [id, setId] = useLessonParam('code', 'hamming')
  const c = CODES[id] ?? CODES.hamming
  if (c === undefined) return null
  const r = c.n - c.k
  const total = c.q ** r
  const e = Math.floor((c.d - 1) / 2)
  const spent = Array.from({ length: e + 1 }, (_, j) =>
    patternsOfWeight(c.n, j, c.q),
  )
  const used = spent.reduce((s, v) => s + v, 0)
  const perfect = used === total
  const fits = packingRadius(c.n, c.k, c.q)
  const names = ['no error', '1 error', '2 errors', '3 errors']

  return (
    <Figure label="Syndromes spent on correctable errors">
      <Choice
        label="Code"
        value={id}
        onChange={setId}
        options={Object.entries(CODES).map(([value, entry]) => ({
          value,
          label: entry.label,
        }))}
      />
      <div
        className="mt-6 flex h-14 border border-rule-strong bg-paper"
        role="img"
        aria-label={`${used} of ${total} syndromes used`}
      >
        {spent.map((v, j) => (
          <div
            key={j}
            className={cn('h-full min-w-[2px] border-r border-sheet', FILLS[j])}
            style={{ width: `${(v / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-base">
        {spent.map((v, j) => (
          <li key={j} className="flex items-center gap-2">
            <span className={cn('size-3', FILLS[j])} />
            {names[j]} <span className="font-mono text-[0.95rem]">{v}</span>
          </li>
        ))}
        {!perfect && (
          <li className="flex items-center gap-2">
            <span className="size-3 border border-rule-strong bg-paper" />
            left over{' '}
            <span className="font-mono text-[0.95rem]">{total - used}</span>
          </li>
        )}
      </ul>
      <Readouts
        className="mt-4 border-t border-rule pt-4"
        items={[
          {
            tex: `q^{\\,n-k}=${c.q}^{${r}}`,
            value: total,
            unit: 'syndromes',
          },
          {
            tex: `\\sum_{j\\le ${e}}\\binom{${c.n}}{j}${c.q === 2 ? '' : `${c.q - 1}^j`}`,
            value: used,
            unit: 'patterns',
          },
          { tex: 'd_{\\min}', value: c.d },
        ]}
      />
      <p className="mt-3" aria-live="polite">
        {perfect ? (
          <>
            <strong className="font-semibold text-known">Perfect.</strong> Every
            syndrome names one pattern of at most {e}{' '}
            {e === 1 ? 'error' : 'errors'}, and every received word lies within{' '}
            {e} {e === 1 ? 'flip' : c.q === 2 ? 'flips' : 'changes'} of exactly
            one code word.
          </>
        ) : (
          <>
            {total - used}{' '}
            {total - used === 1 ? 'syndrome names' : 'syndromes name'} no
            pattern of at most {e} {e === 1 ? 'error' : 'errors'}. They detect
            heavier errors without being able to repair them reliably
            {fits === e ? '' : ', and the count alone would allow more'}.
          </>
        )}
      </p>
    </Figure>
  )
}

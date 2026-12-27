import {
  Choice,
  ControlRow,
  Readouts,
  StepButtons,
} from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { Figure } from '@/components/Section.tsx'
import { clampStep, useLessonParams } from '@/components/useStepParam.ts'
import { useWidth } from '@/components/useWidth.ts'
import { entropy, sum } from '@/domain/entropy.ts'
import {
  averageLength,
  efficiency,
  huffman,
  type HuffmanNode,
} from '@/domain/huffman.ts'

const SOURCES: Record<string, { label: string; p: readonly number[] }> = {
  four: { label: 'Four symbols', p: [0.45, 0.3, 0.13, 0.12] },
  ties: { label: 'With ties', p: [0.4, 0.2, 0.2, 0.1, 0.1] },
  six: { label: 'Six symbols', p: [0.25, 0.25, 0.2, 0.1, 0.1, 0.1] },
}
const NAMES = 'ABCDEF'
const COUNT: Record<number, string> = { 2: 'two', 3: 'three', 4: 'four' }
const show = (p: number) => String(Number(p.toFixed(2)))

/** Leaves from top to bottom, the branch with the earliest symbol first. */
function leavesOf(node: HuffmanNode): HuffmanNode[] {
  if (node.children.length === 0) return [node]
  const rank = (n: HuffmanNode) => n.symbol ?? n.id
  return node.children
    .map(leavesOf)
    .sort((a, b) => Math.min(...a.map(rank)) - Math.min(...b.map(rank)))
    .flat()
}

export function HuffmanTree() {
  const [params, setParams] = useLessonParams({
    source: 'four',
    base: '2',
    merge: '2',
  })
  const [ref, width] = useWidth<HTMLDivElement>(700)
  const source = SOURCES[params.source] ?? SOURCES.four
  const p = source?.p ?? []
  const arity = params.base === '3' ? 3 : params.base === '4' ? 4 : 2
  const code = huffman(p, arity)
  const total = code.merges.length + 1
  const step = clampStep(params.merge, total)
  const done = code.merges.slice(0, step - 1)
  const upcoming = code.merges[step - 1]?.parts.map((n) => n.id) ?? []
  const finished = step === total

  // Leaves in the order of the final tree, so branches never cross.
  const leaves = leavesOf(code.root)
  const gap = 38
  const top = 22
  const left = 70
  const right = finished ? 58 : 30
  // Room between joins for a probability and a digit side by side.
  const drawn = Math.max(width, left + right + 62 * code.merges.length)
  const dx = (drawn - left - right) / code.merges.length
  const place = new Map<number, { x: number; y: number }>()
  leaves.forEach((n, i) => place.set(n.id, { x: left, y: top + i * gap }))
  code.merges.forEach(({ parts, made }, round) => {
    const ys = parts.map((n) => place.get(n.id)?.y ?? 0)
    place.set(made.id, {
      x: left + (round + 1) * dx,
      y: (Math.min(...ys) + Math.max(...ys)) / 2,
    })
  })
  const at = (n: HuffmanNode) => place.get(n.id) ?? { x: 0, y: 0 }
  const mean = averageLength(p, code.lengths)
  const reached = done.at(-1)?.made
  const next = code.merges[step - 1]

  return (
    <Figure label="Building a Huffman code by joining the least likely nodes">
      <div className="space-y-3">
        <ControlRow label="Source">
          <Choice
            label="Source"
            value={params.source}
            onChange={(v) => setParams({ source: v, merge: '1' })}
            options={Object.entries(SOURCES).map(([value, s]) => ({
              value,
              label: s.label,
            }))}
          />
        </ControlRow>
        <ControlRow label="Digits">
          <Choice
            label="Digits per branch"
            value={arity}
            onChange={(v) => setParams({ base: String(v), merge: '1' })}
            options={[
              { value: 2, label: 'Binary' },
              { value: 3, label: 'Ternary' },
              { value: 4, label: 'Quaternary' },
            ]}
          />
        </ControlRow>
      </div>

      <div ref={ref} className="mt-5 min-w-0">
        <Scrollable focusX={reached === undefined ? 0 : at(reached).x}>
          <svg
            width={drawn}
            height={top + (leaves.length - 1) * gap + 24}
            role="img"
            aria-label={`Huffman tree after ${step - 1} of ${total - 1} rounds`}
          >
            {done.map(({ parts, made }) => {
              const m = at(made)
              return (
                <g key={made.id}>
                  {parts.map((part, digit) => {
                    const c = at(part)
                    return (
                      <g key={part.id}>
                        <path
                          d={`M${c.x} ${c.y}H${m.x}V${m.y}`}
                          fill="none"
                          stroke={
                            part.p === 0 ? 'var(--rule-strong)' : 'var(--known)'
                          }
                          strokeDasharray={part.p === 0 ? '3 3' : undefined}
                          strokeWidth={1.75}
                        />
                        {finished && (
                          <text
                            x={m.x - 11}
                            y={c.y - 5}
                            textAnchor="middle"
                            className="fig-text"
                            style={{ fill: 'var(--gold-ink)' }}
                            fontWeight={600}
                          >
                            {digit}
                          </text>
                        )}
                      </g>
                    )
                  })}
                </g>
              )
            })}
            {[...leaves, ...done.map((d) => d.made)].map((n) => {
              const { x, y } = at(n)
              const leaf = n.children.length === 0
              const joined = done.some((d) =>
                d.parts.some((part) => part.id === n.id),
              )
              const picked = upcoming.includes(n.id)
              const word = n.symbol === null ? '' : (code.words[n.symbol] ?? '')
              return (
                <g key={n.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r={picked ? 7 : 4.5}
                    fill={
                      picked
                        ? 'var(--focus)'
                        : joined
                          ? 'var(--known)'
                          : 'var(--ink)'
                    }
                  />
                  {leaf ? (
                    <text
                      x={4}
                      y={y + 4}
                      className="fig-text"
                      style={{
                        fill: picked
                          ? 'var(--focus)'
                          : n.symbol === null
                            ? 'var(--mute)'
                            : 'var(--text)',
                      }}
                    >
                      {n.symbol === null
                        ? '∅ 0'
                        : `${NAMES[n.symbol]} ${show(n.p)}`}
                    </text>
                  ) : (
                    <text
                      x={x + 9}
                      y={y + 4}
                      className="fig-text"
                      fontWeight={600}
                      style={{
                        fill: picked ? 'var(--focus)' : 'var(--ink)',
                        paintOrder: 'stroke',
                        stroke: 'var(--sheet)',
                        strokeWidth: 4,
                      }}
                    >
                      {show(n.p)}
                    </text>
                  )}
                  {leaf && finished && word !== '' && (
                    <title>{`${NAMES[n.symbol ?? 0]}: ${word}`}</title>
                  )}
                </g>
              )
            })}
          </svg>
        </Scrollable>
      </div>

      <div className="mt-4 border-t border-rule pt-4" aria-live="polite">
        {finished ? (
          <>
            <ul className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-base">
              {code.words.map((w, i) => (
                <li key={i}>
                  <span className="text-mute">{NAMES[i]}</span>{' '}
                  <span className="font-semibold text-ink">{w}</span>
                </li>
              ))}
            </ul>
            <Readouts
              className="mt-4"
              items={[
                { tex: 'H', value: entropy(p).toFixed(3), unit: 'bits' },
                {
                  tex: '\\bar l',
                  value: mean.toFixed(3),
                  unit: `${arity === 2 ? 'binary' : arity === 3 ? 'ternary' : 'quaternary'} digits`,
                },
                {
                  tex:
                    arity === 2
                      ? '\\eta=H/\\bar l'
                      : `\\eta=H/(\\bar l\\,\\log_2 ${arity})`,
                  value: efficiency(p, code.lengths, arity).toFixed(3),
                  emphasis: true,
                },
              ]}
            />
          </>
        ) : (
          next !== undefined && (
            <p className="max-w-[42rem]">
              <MathText
                text={`${
                  step === 1 && code.fillers > 0
                    ? `With ${p.length} symbols and joins of ${COUNT[arity] ?? arity}, the root would be left with ${code.fillers === 1 ? 'an unused branch' : 'two unused branches'}. ${code.fillers === 1 ? 'An empty symbol ∅ of probability 0 fills' : 'Two empty symbols ∅ of probability 0 fill'} the gap at the bottom of the tree. `
                    : ''
                }Join the ${COUNT[arity] ?? arity} least likely nodes: $${next.parts
                  .map((n) => show(n.p))
                  .reverse()
                  .join('+')}=${show(sum(next.parts.map((n) => n.p)))}$.`}
              />
            </p>
          )
        )}
        <StepButtons
          className="mt-4"
          step={step}
          total={total}
          onStep={(n) => setParams({ merge: String(n) })}
          next={step === total - 1 ? 'Read the code' : 'Join'}
        />
      </div>
    </Figure>
  )
}

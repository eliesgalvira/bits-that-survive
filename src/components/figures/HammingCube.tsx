import { useState } from 'react'
import { BitRow } from '@/components/BitRow.tsx'
import { Choice, ControlRow, Readouts } from '@/components/controls.tsx'
import { Figure } from '@/components/Section.tsx'
import { guarantees, nearest } from '@/domain/block-code.ts'
import {
  bitsOf,
  distance,
  flip,
  parseBits,
  showBits,
  type Bit,
  type Bits,
} from '@/domain/gf2.ts'

const CODES: Record<string, { label: string; words: Bits[]; d: number }> = {
  repeat: {
    label: 'Repeat the bit',
    words: ['000', '111'].map(parseBits),
    d: 3,
  },
  parity: {
    label: 'Even parity',
    words: ['000', '011', '101', '110'].map(parseBits),
    d: 2,
  },
  all: {
    label: 'Every string',
    words: Array.from({ length: 8 }, (_, i) => bitsOf(i, 3)),
    d: 1,
  },
}
const CORNERS = Array.from({ length: 8 }, (_, i) => bitsOf(i, 3))

/** Corner b1b2b3 drawn in parallel projection. */
const at = (b: Bits) => ({
  x: 66 + (b[2] ?? 0) * 150 + (b[1] ?? 0) * 70,
  y: 236 - (b[0] ?? 0) * 150 - (b[1] ?? 0) * 52,
})

export function HammingCube() {
  const [id, setId] = useState('repeat')
  const [z, setZ] = useState<readonly Bit[]>([0, 1, 0])
  const code = CODES[id] ?? { label: '', words: [], d: 1 }
  const near = nearest(code.words, z)
  const gap = distance(near[0] ?? z, z)
  const { detects, corrects, erasures } = guarantees(code.d)
  const inCode = (b: Bits) =>
    code.words.some((w) => showBits(w) === showBits(b))
  const verdict =
    gap === 0
      ? 'This is a code word, so the receiver accepts it.'
      : near.length === 1
        ? `Not a code word. The nearest one is ${showBits(near[0] ?? [])}, ${gap} ${gap === 1 ? 'flip' : 'flips'} away.`
        : `Not a code word, so an error is certain. ${near.length} code words are one flip away and nothing tells them apart.`

  return (
    <Figure label="Three-bit strings as the corners of a cube">
      <ControlRow label="Code">
        <Choice
          label="Code"
          value={id}
          onChange={setId}
          options={Object.entries(CODES).map(([value, c]) => ({
            value,
            label: c.label,
          }))}
        />
      </ControlRow>
      <div className="mt-4 grid items-center gap-x-10 gap-y-4 md:grid-cols-[20rem_1fr]">
        <svg
          viewBox="0 0 330 270"
          className="mx-auto w-full max-w-[20.6rem]"
          role="group"
          aria-label="Cube of received strings"
        >
          {CORNERS.flatMap((a, i) =>
            CORNERS.slice(i + 1)
              .filter((b) => distance(a, b) === 1)
              .map((b) => (
                <line
                  key={showBits(a) + showBits(b)}
                  x1={at(a).x}
                  y1={at(a).y}
                  x2={at(b).x}
                  y2={at(b).y}
                  stroke="var(--rule-strong)"
                  strokeWidth={1.5}
                />
              )),
          )}
          {gap > 0 &&
            near
              .filter((w) => distance(w, z) === 1)
              .map((w) => (
                <line
                  key={showBits(w)}
                  x1={at(z).x}
                  y1={at(z).y}
                  x2={at(w).x}
                  y2={at(w).y}
                  stroke="var(--focus)"
                  strokeWidth={4}
                />
              ))}
          {CORNERS.map((b) => {
            const name = showBits(b)
            const chosen = name === showBits(z)
            const word = inCode(b)
            const { x, y } = at(b)
            return (
              <g
                key={name}
                role="button"
                tabIndex={0}
                aria-pressed={chosen}
                aria-label={`Receive ${name}${word ? ', a code word' : ''}`}
                onClick={() => setZ(b)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setZ(b)
                  }
                }}
                className="cursor-pointer"
              >
                <circle cx={x} cy={y} r={22} fill="transparent" />
                {chosen && (
                  <circle
                    cx={x}
                    cy={y}
                    r={16}
                    fill="none"
                    stroke="var(--focus)"
                    strokeWidth={2.5}
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={word ? 10 : 6}
                  fill={word ? 'var(--ink)' : 'var(--sheet)'}
                  stroke="var(--ink)"
                  strokeWidth={1.75}
                />
                <text
                  x={x + ((b[2] ?? 0) === 1 ? 21 : -21)}
                  y={y + 5}
                  textAnchor={(b[2] ?? 0) === 1 ? 'start' : 'end'}
                  className="fig-text"
                  style={{ fill: chosen ? 'var(--focus)' : 'var(--text)' }}
                  fontWeight={word ? 600 : 400}
                >
                  {name}
                </text>
              </g>
            )
          })}
        </svg>
        <div className="min-w-0">
          <p className="folio text-focus">Received</p>
          <BitRow
            className="mt-2"
            bits={z}
            label="Received string"
            tone={() => 'focus'}
            onFlip={(i) => setZ(z.map((b, j) => (i === j ? flip(b) : b)))}
          />
          <p className="mt-3 min-h-[4.8em] sm:min-h-[3.2em]" aria-live="polite">
            {verdict}
          </p>
          <Readouts
            className="mt-3 border-t border-rule pt-4"
            items={[
              { tex: 'd_{\\min}', value: code.d, emphasis: true },
              { tex: '\\text{detects}', value: detects, unit: 'errors' },
              { tex: '\\text{corrects}', value: corrects, unit: 'errors' },
              { tex: '\\text{fills}', value: erasures, unit: 'erasures' },
            ]}
          />
        </div>
      </div>
    </Figure>
  )
}

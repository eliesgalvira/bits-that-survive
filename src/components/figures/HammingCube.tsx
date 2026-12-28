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
import { useLocale } from '@/lib/locale-context.ts'

const CODES: Record<
  string,
  { labelEn: string; labelEs: string; words: Bits[]; d: number }
> = {
  repeat: {
    labelEn: 'Repetition (3,1)',
    labelEs: 'Repetición (3,1)',
    words: ['000', '111'].map(parseBits),
    d: 3,
  },
  parity: {
    labelEn: 'Even parity (3,2)',
    labelEs: 'Paridad par (3,2)',
    words: ['000', '011', '101', '110'].map(parseBits),
    d: 2,
  },
  all: {
    labelEn: 'Uncoded (3,3)',
    labelEs: 'Sin codificar (3,3)',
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
  const { locale, t } = useLocale()
  const [id, setId] = useState('repeat')
  const [z, setZ] = useState<readonly Bit[]>([0, 1, 0])
  const code = CODES[id] ?? { labelEn: '', labelEs: '', words: [], d: 1 }
  const near = nearest(code.words, z)
  const gap = distance(near[0] ?? z, z)
  const { detects, corrects, erasures } = guarantees(code.d)
  const inCode = (b: Bits) =>
    code.words.some((w) => showBits(w) === showBits(b))
  const verdict =
    gap === 0
      ? t(
          'Palabra código válida, aceptada directamente.',
          'Valid code word, accepted directly.',
        )
      : near.length === 1
        ? t(
            `Palabra no válida. La palabra código más cercana es ${showBits(near[0] ?? [])}, a distancia ${gap}.`,
            `Invalid word. Nearest code word is ${showBits(near[0] ?? [])} at distance ${gap}.`,
          )
        : t(
            `Palabra no válida, error detectado. Empatan ${near.length} palabras código a distancia 1, así que la corrección es ambigua.`,
            `Invalid word, error detected. ${near.length} code words tie at distance 1, so correction is ambiguous.`,
          )

  return (
    <Figure
      label={t(
        'Secuencias de tres bits en los vértices de un cubo',
        'Three-bit strings as the corners of a cube',
      )}
    >
      <ControlRow label={t('Código', 'Code')}>
        <Choice
          label={t('Código', 'Code')}
          value={id}
          onChange={setId}
          options={Object.entries(CODES).map(([value, c]) => ({
            value,
            label: locale === 'es' ? c.labelEs : c.labelEn,
          }))}
        />
      </ControlRow>
      <div className="mt-4 grid items-center gap-x-10 gap-y-4 md:grid-cols-[20rem_1fr]">
        <svg
          viewBox="0 0 330 270"
          className="mx-auto w-full max-w-[20.6rem]"
          role="group"
          aria-label={t(
            'Cubo de secuencias recibidas',
            'Cube of received strings',
          )}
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
                aria-label={t(
                  `Recibir ${name}${word ? ', palabra código' : ''}`,
                  `Receive ${name}${word ? ', a code word' : ''}`,
                )}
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
          <p className="folio text-focus">{t('Recibida', 'Received')}</p>
          <BitRow
            className="mt-2"
            bits={z}
            label={t('Secuencia recibida', 'Received string')}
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
              {
                tex: t('\\text{detecta}', '\\text{detects}'),
                value: detects,
                unit:
                  detects === 1 ? t('error', 'error') : t('errores', 'errors'),
              },
              {
                tex: t('\\text{corrige}', '\\text{corrects}'),
                value: corrects,
                unit:
                  corrects === 1 ? t('error', 'error') : t('errores', 'errors'),
              },
              {
                tex: t('\\text{recupera}', '\\text{fills}'),
                value: erasures,
                unit:
                  erasures === 1
                    ? t('borrón', 'erasure')
                    : t('borrones', 'erasures'),
              },
            ]}
          />
        </div>
      </div>
    </Figure>
  )
}

import { useState } from 'react'
import { Choice, Readouts, Slider } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useLessonParam } from '@/components/useStepParam.ts'
import { useWidth } from '@/components/useWidth.ts'
import {
  bec,
  blahutArimoto,
  bsc,
  channelInformation,
  inSeries,
  outputDistribution,
  symmetric,
  type ChannelMatrix,
} from '@/domain/channel.ts'
import { entropyTerm, sum } from '@/domain/entropy.ts'
import { num } from '@/lib/format.ts'
import { useLocale } from '@/lib/locale-context.ts'

type Kind = {
  readonly labelEn: string
  readonly labelEs: string
  readonly paramEn: string
  readonly paramEs: string
  readonly max: number
  readonly matrix: (p: number) => ChannelMatrix
  readonly outputs: readonly string[]
  readonly formulaEn: string
  readonly formulaEs: string
  readonly noteEn: string
  readonly noteEs: string
}

const KINDS: Record<string, Kind> = {
  bsc: {
    labelEn: 'BSC',
    labelEs: 'BSC',
    paramEn: 'Flip probability $p$',
    paramEs: 'Probabilidad de error $p$',
    max: 1,
    matrix: bsc,
    outputs: ['0', '1'],
    formulaEn: 'C=1-h(p)',
    formulaEs: 'C=1-h(p)',
    noteEn:
      'Both rows contain $1-p$ and $p$, so $H(Y\\mid X)=h(p)$ for every input. Only $H(Y)$ varies, peaking at 1 bit for a uniform input. For $p>0.5$, flipping every received bit reduces the error probability to $1-p$, which is why the capacity curve is symmetric around $p=0.5$.',
    noteEs:
      'Ambas filas contienen $1-p$ y $p$, así que $H(Y\\mid X)=h(p)$ para cualquier entrada. Solo cambia $H(Y)$, que alcanza 1 bit con entrada uniforme. Para $p>0{,}5$, invertir todos los bits recibidos rebaja la probabilidad de error a $1-p$, por lo que la curva de capacidad es simétrica respecto a $p=0{,}5$.',
  },
  bec: {
    labelEn: 'BEC',
    labelEs: 'BEC',
    paramEn: 'Erasure probability $p$',
    paramEs: 'Probabilidad de borrón $p$',
    max: 1,
    matrix: bec,
    outputs: ['0', '?', '1'],
    formulaEn: 'C=1-p',
    formulaEs: 'C=1-p',
    noteEn:
      'Every non-erased bit arrives intact and the receiver knows which positions were erased, so a fraction $1-p$ of transmitted bits gets through.',
    noteEs:
      'Todo bit no borrado llega intacto y el receptor sabe qué posiciones se han borrado, así que atraviesa el canal una fracción $1-p$ de los bits enviados.',
  },
  series: {
    labelEn: 'Cascaded BSC',
    labelEs: 'BSC en cascada',
    paramEn: 'Flip probability $p$ each',
    paramEs: 'Probabilidad de error $p$ en cada uno',
    max: 1,
    matrix: (p) => inSeries(bsc(p), bsc(p)),
    outputs: ['0', '1'],
    formulaEn: 'C=1-h(2p(1-p))',
    formulaEs: 'C=1-h(2p(1-p))',
    noteEn:
      'A bit comes out flipped when exactly one stage flips it, giving effective error $p_1(1-p_2)+(1-p_1)p_2$. Two flips cancel.',
    noteEs:
      'Un bit sale invertido cuando lo altera exactamente una de las dos etapas, dando una probabilidad efectiva $p_1(1-p_2)+(1-p_1)p_2$. Dos inversiones se cancelan.',
  },
  ternary: {
    labelEn: 'Ternary symmetric',
    labelEs: 'Ternario simétrico',
    paramEn: 'Error probability $p$',
    paramEs: 'Probabilidad de error $p$',
    max: 1,
    matrix: (p) => symmetric(3, p),
    outputs: ['0', '1', '2'],
    formulaEn: 'C=\\log_2 3-H(\\text{row})',
    formulaEs: 'C=\\log_2 3-H(\\text{fila})',
    noteEn:
      'Each row permutes $(1-p,\\frac p2,\\frac p2)$. Capacity equals $\\log_2 3 - H(\\text{row})$ and drops to 0 at $p=\\frac23$, where all rows become uniform.',
    noteEs:
      'Cada fila permuta $(1-p,\\frac p2,\\frac p2)$. La capacidad vale $\\log_2 3 - H(\\text{fila})$ y cae a 0 en $p=\\frac23$, donde todas las filas quedan uniformes.',
  },
}

export function ChannelExplorer() {
  const { locale, t } = useLocale()
  const [id, setId] = useLessonParam('channel', 'bsc')
  const [p, setP] = useState(0.1)
  const [q, setQ] = useState(0.8)
  const [ref, width] = useWidth<HTMLDivElement>(700)
  const kind = KINDS[id] ?? KINDS.bsc
  if (kind === undefined) return null
  const w = kind.matrix(p)
  const inputs = w.length
  const inputAt = (a: number) => [
    a,
    ...Array.from({ length: inputs - 1 }, () => (1 - a) / (inputs - 1)),
  ]
  const px = inputAt(q)
  const py = outputDistribution(px, w)
  const info = channelInformation(px, w)
  const hY = sum(py.map(entropyTerm))
  const capacity = blahutArimoto(w).capacity
  const limit = Math.log2(w[0]?.length ?? 2)

  const narrow = width < 560
  const dw = narrow ? width : Math.min(300, width * 0.42)
  const dh = 190
  const cw = narrow ? width : width - dw - 40
  const row = (i: number, n: number) => 26 + (i / (n - 1)) * (dh - 52)
  const x0 = 58
  const x1 = dw - 58

  const plotLeft = 34
  const plotH = 150
  const top = 14
  const cx = (a: number) => plotLeft + a * (cw - plotLeft - 10)
  const cy = (v: number) => top + (1 - v / Math.log2(inputs)) * plotH
  const curve = Array.from({ length: 81 }, (_, i) => {
    const a = i / 80
    return `${cx(a)},${cy(channelInformation(inputAt(a), w))}`
  }).join(' ')
  const best = 1 / inputs

  return (
    <Figure
      label={t(
        'Un canal y la información que lo atraviesa',
        'A channel and the information that crosses it',
      )}
    >
      <Choice
        label={t('Canal', 'Channel')}
        value={id}
        onChange={setId}
        options={Object.entries(KINDS).map(([value, k]) => ({
          value,
          label: locale === 'es' ? k.labelEs : k.labelEn,
        }))}
      />
      <p className="mt-4 max-w-[46rem]">
        <MathText text={locale === 'es' ? kind.noteEs : kind.noteEn} />
      </p>
      <div
        ref={ref}
        className="mt-5 flex min-w-0 flex-wrap items-start gap-x-10 gap-y-4"
      >
        <svg
          width={dw}
          height={dh}
          role="img"
          aria-label={t(
            `Filas de la matriz del canal: ${w.map((r) => r.map((v) => v.toFixed(2)).join(' ')).join(', ')}`,
            `Channel matrix rows ${w.map((r) => r.map((v) => v.toFixed(2)).join(' ')).join(', ')}`,
          )}
        >
          {w.map((r, i) =>
            r.map((v, j) =>
              v === 0 ? null : (
                <line
                  key={`${i}-${j}`}
                  x1={x0}
                  x2={x1}
                  y1={row(i, inputs)}
                  y2={row(j, r.length)}
                  stroke={
                    kind.outputs[j] === String(i)
                      ? 'var(--known)'
                      : 'var(--gold)'
                  }
                  strokeWidth={1 + 13 * v * (px[i] ?? 0)}
                  strokeOpacity={0.85}
                />
              ),
            ),
          )}
          {w.map((_, i) => (
            <g key={i}>
              <circle cx={x0} cy={row(i, inputs)} r={6} fill="var(--ink)" />
              <text x={0} y={row(i, inputs) - 1} className="fig-text">
                {i}
              </text>
              <text x={0} y={row(i, inputs) + 13} className="fig-text-sm">
                {num((px[i] ?? 0).toFixed(2), locale)}
              </text>
            </g>
          ))}
          {kind.outputs.map((name, j) => (
            <g key={name}>
              <circle
                cx={x1}
                cy={row(j, kind.outputs.length)}
                r={6}
                fill="var(--ink)"
              />
              <text
                x={dw}
                y={row(j, kind.outputs.length) - 1}
                textAnchor="end"
                className="fig-text"
              >
                {name}
              </text>
              <text
                x={dw}
                y={row(j, kind.outputs.length) + 13}
                textAnchor="end"
                className="fig-text-sm"
              >
                {num((py[j] ?? 0).toFixed(2), locale)}
              </text>
            </g>
          ))}
        </svg>
        <svg
          width={cw}
          height={top + plotH + 36}
          role="img"
          aria-label={t(
            `Información mutua frente a la probabilidad de enviar 0. Ahora ${info.toFixed(3)} bits, máximo ${capacity.toFixed(3)}`,
            `Mutual information against the probability of sending 0. Now ${info.toFixed(3)} bits, at most ${capacity.toFixed(3)}`,
          )}
        >
          {[0, 0.5, 1, ...(inputs === 3 ? [1.5] : [])].map((v) => (
            <g key={v}>
              <line
                x1={plotLeft}
                x2={cw - 10}
                y1={cy(v)}
                y2={cy(v)}
                stroke="var(--rule)"
              />
              <text
                x={plotLeft - 7}
                y={cy(v) + 4}
                textAnchor="end"
                className="fig-text-sm"
              >
                {num(v, locale)}
              </text>
            </g>
          ))}
          <polyline
            points={curve}
            fill="none"
            stroke="var(--known)"
            strokeWidth={2.25}
          />
          <line
            x1={cx(best)}
            x2={cx(best)}
            y1={cy(capacity)}
            y2={cy(0)}
            stroke="var(--known)"
            strokeDasharray="3 3"
          />
          <text
            x={cx(best) + 7}
            y={Math.max(top + 10, cy(capacity) - 8)}
            className="fig-text"
            style={{
              fill: 'var(--known)',
              paintOrder: 'stroke',
              stroke: 'var(--sheet)',
              strokeWidth: 4,
            }}
            fontWeight={600}
          >
            C = {num(capacity.toFixed(3), locale)}
          </text>
          <circle
            cx={cx(q)}
            cy={cy(info)}
            r={6}
            fill="var(--focus)"
            stroke="var(--sheet)"
            strokeWidth={2}
          />
          <text
            x={plotLeft}
            y={top + plotH + 18}
            textAnchor="middle"
            className="fig-text-sm"
          >
            0
          </text>
          <text
            x={cw - 10}
            y={top + plotH + 18}
            textAnchor="middle"
            className="fig-text-sm"
          >
            1
          </text>
          <text
            x={cx(0.5)}
            y={top + plotH + 32}
            textAnchor="middle"
            className="fig-text-sm"
          >
            P(X = 0)
          </text>
        </svg>
      </div>
      <div className="mt-5 grid gap-x-10 gap-y-2 border-t border-rule pt-4 sm:grid-cols-2">
        <Slider
          id="channel-p"
          label={locale === 'es' ? kind.paramEs : kind.paramEn}
          min={0}
          max={kind.max}
          step={0.01}
          value={p}
          onChange={setP}
          display={num(p.toFixed(2), locale)}
        />
        <Slider
          id="channel-q"
          label={t('Entrada $P(X=0)$', 'Input $P(X=0)$')}
          min={0}
          max={1}
          step={0.01}
          value={q}
          onChange={setQ}
          display={num(q.toFixed(2), locale)}
        />
      </div>
      <div className="mt-4">
        <div
          className="flex h-7 bg-rule/60"
          role="img"
          aria-label={t(
            `De ${num(hY.toFixed(3), 'es')} bits recibidos, ${num(info.toFixed(3), 'es')} provienen de la entrada y ${num((hY - info).toFixed(3), 'es')} del ruido`,
            `Of ${hY.toFixed(3)} bits received, ${info.toFixed(3)} come from the input and ${(hY - info).toFixed(3)} from the noise`,
          )}
        >
          <div
            className="bg-known"
            style={{ width: `${(info / limit) * 100}%` }}
          />
          <div
            className="bg-gold"
            style={{ width: `${((hY - info) / limit) * 100}%` }}
          />
        </div>
        <Readouts
          className="mt-3"
          items={[
            {
              tex: '\\htmlClass{text-known}{I(X;Y)}',
              value: num(info.toFixed(3), locale),
              unit: 'bits',
              emphasis: true,
            },
            {
              tex: '\\htmlClass{text-gold-ink}{H(Y\\mid X)}',
              value: num((hY - info).toFixed(3), locale),
              unit: 'bits',
            },
            { tex: 'H(Y)', value: num(hY.toFixed(3), locale), unit: 'bits' },
            {
              tex: locale === 'es' ? kind.formulaEs : kind.formulaEn,
              value: num(capacity.toFixed(3), locale),
              unit: 'bits',
            },
          ]}
        />
      </div>
    </Figure>
  )
}

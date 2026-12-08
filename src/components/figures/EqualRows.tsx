import { useMemo, useState } from 'react'
import { Readouts, Slider } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { useWidth } from '@/components/useWidth.ts'
import { blahutArimoto } from '@/domain/channel.ts'
import { analyzeJoint, entropy } from '@/domain/entropy.ts'
import { formatExact } from '@/domain/fraction.ts'
import { markovMemory } from '@/domain/markov.ts'
import { vernamJoint, vernamRows } from '@/domain/vernam.ts'

const MESSAGE = { values: [0, 1, 2], probs: [1 / 2, 1 / 3, 1 / 6] }
/** The key the slider moves toward, away from uniform. */
const SKEWED = [0.7, 0.2, 0.1]
const COLORS = ['#efe6d0', '#d2ae5e', '#6fa08d']

function keyAt(t: number): number[] {
  return SKEWED.map((p) => (1 - t) / 3 + t * p)
}

const bits = (v: number) => (Math.abs(v) < 5e-4 ? '0' : v.toFixed(3))

function Diagram({
  joint,
  width,
}: {
  readonly joint: readonly (readonly number[])[]
  readonly width: number
}) {
  const narrow = width < 560
  const height = narrow ? 280 : 320
  const gap = 14
  const usable = height - 2 * gap
  const barW = narrow ? 16 : 20
  const labelW = narrow ? 58 : 72
  const xl = labelW
  const xr = width - labelW - barW
  const pm = joint.map((r) => r.reduce((s, v) => s + v, 0))
  const pc = [0, 1, 2].map((c) => joint.reduce((s, r) => s + (r[c] ?? 0), 0))

  // Left segments, each split by cryptogram in order; right segments split by message.
  const leftTop: number[] = []
  let y = 0
  pm.forEach((p, m) => {
    leftTop[m] = y + m * gap
    y += p * usable
  })
  const rightTop: number[] = []
  y = 0
  pc.forEach((p, c) => {
    rightTop[c] = y + c * gap
    y += p * usable
  })
  const leftCursor = [...leftTop]
  const rightCursor = [...rightTop]
  const ribbons: { m: number; c: number; y0: number; y1: number; h: number }[] =
    []
  for (let c = 0; c < 3; c++) {
    for (let m = 0; m < 3; m++) {
      const h = (joint[m]?.[c] ?? 0) * usable
      const y0 = leftCursor[m] ?? 0
      const y1 = rightCursor[c] ?? 0
      ribbons.push({ m, c, y0, y1, h })
      leftCursor[m] = y0 + h
      rightCursor[c] = y1 + h
    }
  }
  const x0 = xl + barW
  const x1 = xr
  const mid = (x0 + x1) / 2
  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label="Messages on the left joined to cryptograms on the right by bands as thick as the probability of each pair"
    >
      {ribbons.map((r) =>
        r.h > 0.2 ? (
          <path
            key={`${r.m}-${r.c}`}
            d={`M${x0} ${r.y0}C${mid} ${r.y0} ${mid} ${r.y1} ${x1} ${r.y1}L${x1} ${r.y1 + r.h}C${mid} ${r.y1 + r.h} ${mid} ${r.y0 + r.h} ${x0} ${r.y0 + r.h}Z`}
            fill={COLORS[r.m]}
            fillOpacity={0.32}
          />
        ) : null,
      )}
      {pm.map((p, m) => (
        <g key={m}>
          <rect
            x={xl}
            y={leftTop[m]}
            width={barW}
            height={p * usable}
            fill={COLORS[m]}
          />
          <text
            x={xl - 10}
            y={(leftTop[m] ?? 0) + (p * usable) / 2 - 2}
            textAnchor="end"
            className="fig-text"
            style={{ fill: 'var(--plate-fg)' }}
          >
            m={m}
          </text>
          <text
            x={xl - 10}
            y={(leftTop[m] ?? 0) + (p * usable) / 2 + 13}
            textAnchor="end"
            className="fig-text-sm"
            style={{ fill: 'var(--plate-mute)' }}
          >
            {formatExact(p)}
          </text>
        </g>
      ))}
      {ribbons.map((r) =>
        r.h > 0 ? (
          <rect
            key={`b${r.m}-${r.c}`}
            x={xr}
            y={r.y1}
            width={barW}
            height={r.h}
            fill={COLORS[r.m]}
          />
        ) : null,
      )}
      {pc.map((p, c) => (
        <g key={c}>
          <text
            x={xr + barW + 10}
            y={(rightTop[c] ?? 0) + (p * usable) / 2 - 2}
            className="fig-text"
            style={{ fill: 'var(--plate-fg)' }}
          >
            c={c}
          </text>
          <text
            x={xr + barW + 10}
            y={(rightTop[c] ?? 0) + (p * usable) / 2 + 13}
            className="fig-text-sm"
            style={{ fill: 'var(--plate-mute)' }}
          >
            {p.toFixed(2)}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function EqualRows() {
  const [t, setT] = useState(1)
  const [ref, width] = useWidth<HTMLDivElement>(820)
  const model = useMemo(() => {
    const key = keyAt(t)
    const k = { values: [0, 1, 2], probs: key }
    const rows = vernamRows(3, MESSAGE, k)
    const joint = vernamJoint(3, MESSAGE, k)
    const info = analyzeJoint(joint).mutualInformation
    return {
      joint,
      hK: entropy(key),
      info,
      memory: markovMemory(rows),
      capacity: blahutArimoto(rows).capacity,
      key,
    }
  }, [t])

  const readings = [
    {
      rows: '$p(c\\mid m)$, a cipher',
      equal: 'perfect secrecy',
      weight: 'the messages, $p(m)$',
      tex: 'I(M;C)',
      value: model.info,
    },
    {
      rows: '$p(y\\mid x)$, two sources',
      equal: '$X$ and $Y$ are independent',
      weight: 'the source, $p(x)$',
      tex: 'I(X;Y)',
      value: model.info,
    },
    {
      rows: '$p(\\text{next}\\mid\\text{now})$, a Markov source',
      equal: 'the source has no memory',
      weight: 'the stationary $\\pi$',
      tex: 'I(S_n;S_{n+1})',
      value: model.memory,
    },
    {
      rows: '$p(\\text{received}\\mid\\text{sent})$, a channel',
      equal: 'the capacity is zero',
      weight: 'the best input',
      tex: 'C',
      value: model.capacity,
    },
  ]

  return (
    <div className="rounded-xl bg-plate p-5 text-plate-fg sm:p-8">
      <h2 className="text-[1.5rem] leading-tight text-plate-fg sm:text-[1.75rem]">
        Vernam's cipher over three symbols
      </h2>
      <p className="mt-3 max-w-[46rem] text-[1.05rem] leading-relaxed text-plate-fg/90">
        <MathText text="The three colored bars on the left are the messages $m \in \{0,1,2\}$, and the bars on the right are the cryptograms $c = (m+k) \bmod 3$ after adding a random key $k$. Each band is as thick as that pair's probability, so each bar on the right collects the colors of the messages that reach it. " />
        <strong className="font-semibold text-plate-fg">
          <MathText text="That color mix is what an eavesdropper who reads $c$ learns about $m$." />
        </strong>
        <MathText text=" Slide the key toward uniform and every bar on the right takes the exact same mix as the left column, leaving $c$ with nothing to reveal." />
      </p>

      <div ref={ref} className="mt-6 min-w-0">
        <Diagram joint={model.joint} width={Math.min(width, 760)} />
      </div>

      <div className="mt-6 grid gap-6 border-t border-plate-rule pt-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <Slider
          id="key-skew"
          tone="plate"
          label="Key probabilities $p(k)$ for $k = 0, 1, 2$"
          value={t}
          min={0}
          max={1}
          step={0.01}
          onChange={setT}
          display={
            t === 0
              ? '1/3, 1/3, 1/3'
              : model.key.map((p) => p.toFixed(2)).join(', ')
          }
        />
        <Readouts
          tone="plate"
          items={[
            { tex: 'H(K)', value: bits(model.hK), unit: 'bits' },
            {
              tex: 'I(M;C)',
              value: bits(model.info),
              unit: 'bits',
              emphasis: true,
            },
          ]}
        />
      </div>

      <h3 className="mt-10 text-[1.2rem] text-plate-fg">
        The same rows in four chapters
      </h3>
      <p className="mt-2 max-w-[46rem] text-[1.02rem] leading-relaxed text-plate-fg/90">
        <MathText text="Each row of $p(c\mid m)$ is the output distribution for one message. Relabel those rows and the condition that " />
        <strong className="font-semibold text-plate-fg">
          every row is identical
        </strong>
        <MathText text=" returns in four chapters, with each chapter averaging the rows using its own weights." />
      </p>
      <div className="mt-4 text-[0.98rem]">
        <div className="hidden grid-cols-[1.4fr_1fr_1fr_9rem] gap-4 py-2 text-plate-mute md:grid">
          <span>Rows</span>
          <span>Equal rows mean</span>
          <span>Weighted by</span>
          <span className="text-right">Now</span>
        </div>
        <ul>
          {readings.map((r) => (
            <li
              key={r.tex + r.rows}
              className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-t border-plate-rule py-2.5 md:grid-cols-[1.4fr_1fr_1fr_9rem] md:items-baseline"
            >
              <MathText text={r.rows} />
              <span className="col-start-1 row-start-2 text-plate-fg/85 md:col-start-auto md:row-start-auto md:text-plate-fg">
                <MathText text={r.equal} />
              </span>
              <span className="col-start-1 row-start-3 text-plate-mute md:col-start-auto md:row-start-auto md:text-plate-fg/85">
                <MathText
                  text={`weighted by ${r.weight}`}
                  className="md:hidden"
                />
                <MathText text={r.weight} className="hidden md:inline" />
              </span>
              <span className="col-start-2 row-span-3 row-start-1 whitespace-nowrap text-right font-mono md:col-start-auto md:row-span-1 md:row-start-auto">
                <MathText
                  text={`$${r.tex} =$`}
                  className="mr-2 font-serif text-plate-mute"
                />
                {bits(r.value)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

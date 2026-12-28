import type { CourseTable } from '@/content/tables.ts'
import { formatExact } from '@/domain/fraction.ts'
import type { LadderRung } from '@/domain/modular.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'

/** A joint table set the way the exam prints it, plain labels and all. */
export function PrintedJointTable({ table }: { readonly table: CourseTable }) {
  return (
    <table className="mt-3 border-collapse font-mono text-[0.9rem] tabular-nums">
      <thead>
        <tr className="text-mute">
          <th className="px-2 py-1 font-normal">pxy</th>
          {table.colLabels.map((l) => (
            <th key={l} className="px-3 py-1 font-normal">
              {l.replace('_', '')}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.cells.map((row, i) => (
          <tr key={i} className="border-t border-rule">
            <th className="px-2 py-1 font-normal text-mute">
              {(table.rowLabels[i] ?? '').replace('_', '')}
            </th>
            {row.map((c, j) => (
              <td key={j} className="px-3 py-1 text-center">
                {formatExact(c)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Square and multiply by hand: base^1, base^2, base^4, … with the used rungs marked. */
export function PowerLadder({
  base,
  exponent,
  modulus,
  ladder,
}: {
  readonly base: number
  readonly exponent: number
  readonly modulus: number
  readonly ladder: readonly LadderRung[]
}) {
  const { t } = useLocale()
  return (
    <table className="border-collapse font-mono text-[0.92rem] tabular-nums">
      <caption className="mb-1.5 text-left font-serif text-[0.95rem] text-mute">
        {t(
          `Cuadrados sucesivos de ${base} módulo ${modulus}`,
          `Squares of ${base} modulo ${modulus}`,
        )}
      </caption>
      <tbody>
        {ladder.map((r) => (
          <tr
            key={r.power}
            className={cn('border-t border-rule', r.used && 'bg-gold-wash')}
          >
            <td className="py-1 pr-4">
              {base}
              <sup>{r.power}</sup>
            </td>
            <td className="py-1 pr-4">≡ {r.value}</td>
            <td className="py-1 pr-2 font-serif text-[0.9rem] text-gold-ink">
              {r.used
                ? t(
                    `${r.power} forma parte de ${exponent}`,
                    `${r.power} is part of ${exponent}`,
                  )
                : ''}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

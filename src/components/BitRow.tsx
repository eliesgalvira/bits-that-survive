import { cn } from '@/lib/cn.ts'
import type { Bit } from '@/domain/gf2.ts'
import { useLocale } from '@/lib/locale-context.ts'

export type BitTone =
  | 'plain'
  | 'message'
  | 'parity'
  | 'error'
  | 'erased'
  | 'focus'
  | 'faint'

const TONES: Record<BitTone, string> = {
  plain: 'border-rule-strong bg-paper text-text',
  message: 'border-known bg-known-wash text-ink',
  parity: 'border-gold bg-gold-wash text-ink',
  error: 'border-wrong bg-paper font-semibold text-wrong',
  erased: 'border-dashed border-wrong bg-paper text-wrong',
  focus: 'border-focus bg-paper font-semibold text-focus',
  faint: 'border-rule bg-transparent text-mute',
}

/**
 * Bits as a row of cells. With `onFlip` each cell is a toggle. `null` is an
 * erased bit, drawn as a question mark.
 */
export function BitRow({
  bits,
  label,
  tone,
  onFlip,
  small = false,
  className,
}: {
  readonly bits: readonly (Bit | null)[]
  /** Names the row for assistive technology. */
  readonly label: string
  readonly tone?: (i: number) => BitTone
  readonly onFlip?: ((i: number) => void) | undefined
  readonly small?: boolean
  readonly className?: string
}) {
  const { t } = useLocale()
  const cell = cn(
    'inline-flex shrink-0 items-center justify-center border font-mono tabular-nums',
    small ? 'size-6 text-[0.8rem]' : 'h-10 w-8 text-base sm:w-9',
  )
  return (
    <span
      role={onFlip === undefined ? 'img' : 'group'}
      aria-label={
        onFlip === undefined
          ? `${label}: ${bits.map((b) => b ?? '?').join('')}`
          : label
      }
      className={cn('inline-flex gap-0.5', className)}
    >
      {bits.map((b, i) => {
        const look = cn(cell, TONES[tone?.(i) ?? 'plain'])
        return onFlip === undefined ? (
          <span key={i} aria-hidden className={look}>
            {b ?? '?'}
          </span>
        ) : (
          <button
            key={i}
            type="button"
            aria-label={t(
              `${label}, posición ${i + 1}: ${b ?? 'borrado'}`,
              `${label}, position ${i + 1}: ${b ?? 'erased'}`,
            )}
            onClick={() => onFlip(i)}
            className={cn(look, 'cursor-pointer hover:border-ink')}
          >
            {b ?? '?'}
          </button>
        )
      })}
    </span>
  )
}

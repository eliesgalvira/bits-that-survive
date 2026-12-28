/**
 * Joint tables from past controls, transcribed as printed: rows are values of
 * X, columns values of Y.
 */
import type { JointTable } from '@/domain/entropy.ts'
import { vernamJoint } from '@/domain/vernam.ts'
import type { Locale } from '@/lib/locale-context.ts'

export type CourseTable = {
  readonly id: string
  /** Where it comes from, as the course cites it. */
  readonly source: string
  readonly sourceEs: string
  readonly rowVar: string
  readonly colVar: string
  readonly rowLabels: readonly string[]
  readonly colLabels: readonly string[]
  readonly cells: JointTable
}

export function tableSource(table: CourseTable, locale: Locale): string {
  return locale === 'es' ? table.sourceEs : table.source
}

export const IE54: CourseTable = {
  id: 'ie54',
  source: 'Control 11-05-2022, question 11',
  sourceEs: 'Control 11-05-2022, pregunta 11',
  rowVar: 'X',
  colVar: 'Y',
  rowLabels: ['x_1', 'x_2', 'x_3', 'x_4'],
  colLabels: ['y_1', 'y_2', 'y_3', 'y_4'],
  cells: [
    [1 / 8, 1 / 16, 1 / 32, 1 / 32],
    [1 / 16, 1 / 8, 1 / 32, 1 / 32],
    [1 / 16, 1 / 16, 1 / 16, 1 / 16],
    [1 / 4, 0, 0, 0],
  ],
}

const third = 1 / 3

/** IE-78: F2 = {2, 3} is the message, F1 = {1, 2, 3} the key, F = (F1 + F2) mod 3. */
export const IE78: CourseTable = {
  id: 'ie78',
  source: 'Control 22-11-2017, question 12',
  sourceEs: 'Control 22-11-2017, pregunta 12',
  rowVar: 'F_2',
  colVar: 'F',
  rowLabels: ['2', '3'],
  colLabels: ['0', '1', '2'],
  cells: vernamJoint(
    3,
    { values: [2, 3], probs: [0.5, 0.5] },
    { values: [1, 2, 3], probs: [third, third, third] },
  ),
}

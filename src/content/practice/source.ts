/** Prefix codes, Huffman, arithmetic coding and Lempel-Ziv. */
import {
  arithmeticEncode,
  toNumber,
  type Interval,
} from '@/domain/arithmetic.ts'
import { entropy, sum } from '@/domain/entropy.ts'
import {
  averageLength,
  extension,
  huffman,
  shannonLengths,
} from '@/domain/huffman.ts'
import {
  formatLz77,
  formatLz78,
  lz77Decode,
  lz77Encode,
  lz78Decode,
  lz78Encode,
} from '@/domain/lempel-ziv.ts'
import { classify, kraft } from '@/domain/prefix.ts'
import type { Rng } from '@/domain/random.ts'
import {
  choose,
  comma,
  fact,
  judge,
  m,
  short,
  type Template,
} from '@/content/practice/kit.ts'
import { translator, type Locale } from '@/lib/locale-context.ts'

const list = (items: readonly (string | number)[]) => items.join(', ')

const SOURCES = [
  [0.4, 0.3, 0.15, 0.1, 0.05],
  [0.5, 0.2, 0.15, 0.1, 0.05],
  [0.35, 0.25, 0.2, 0.15, 0.05],
  [0.3, 0.25, 0.2, 0.15, 0.1],
  [0.45, 0.2, 0.15, 0.1, 0.05, 0.05],
  [0.3, 0.2, 0.2, 0.15, 0.1, 0.05],
] satisfies [number[], ...number[][]]

const setOf = (p: readonly number[]) => `\\{${p.map(short).join(';\\ ')}\\}`
const joins = (p: readonly number[], arity = 2, locale: Locale = 'en') =>
  huffman(p, arity).merges.map((round) => {
    const s = Number(round.made.p.toFixed(4)).toString()
    return locale === 'es' ? s.replace('.', ',') : s
  })

function word(rng: Rng, length: number): string {
  let out = ''
  for (let i = 0; i < length; i++) {
    // Repeating an earlier pair now and then gives the pointers work to do.
    out +=
      i > 3 && rng.chance(0.45)
        ? out.slice(rng.int(0, i - 2)).slice(0, 2)
        : rng.pick(['A', 'B', 'C'])
  }
  return out.slice(0, length)
}

/** The text with two different neighbours swapped, and with one letter changed. */
function misreadings(rng: Rng, text: string): string[] {
  const out: string[] = []
  const places = rng.shuffle(
    [...text].flatMap((c, i) =>
      i > 1 && i < text.length - 1 && c !== text[i + 1] ? [i] : [],
    ),
  )
  for (const i of places) {
    out.push(
      text.slice(0, i) +
        (text[i + 1] ?? '') +
        (text[i] ?? '') +
        text.slice(i + 2),
    )
  }
  const at = rng.int(2, text.length - 2)
  for (const c of 'ABC') out.push(text.slice(0, at) + c + text.slice(at + 1))
  return out
}

export const source: readonly Template[] = [
  {
    id: 'kraft',
    topic: 'source',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const base = rng.pick([2, 3])
      const lengths = rng.pick(
        base === 2
          ? [
              [1, 2, 3, 3],
              [2, 2, 2, 3, 3],
              [1, 3, 3, 3, 3],
              [2, 2, 3, 3, 3, 3],
              [1, 2, 3, 4, 4, 4],
              [2, 2, 2, 3, 4, 4, 4],
              [1, 3, 3, 3, 4, 4, 4],
            ]
          : [
              [1, 1, 2, 2, 2],
              [1, 1, 2, 2, 2, 2],
              [1, 2, 2, 2, 2, 2, 2],
              [1, 1, 2, 2, 3, 3, 3],
              [1, 1, 2, 2, 3, 3, 3, 3],
            ],
      )
      const total = kraft(lengths, base).value
      return judge(
        `Existe un código instantáneo ${base === 2 ? 'binario' : 'ternario'} cuyas palabras tienen longitudes ${list(lengths)}.`,
        total <= 1 + 1e-9,
        t(
          `La suma de Kraft vale $\\sum ${base}^{-l_i}=${comma(total, 4)}$. ${total <= 1 + 1e-9 ? 'Al no superar 1, existe un código instantáneo con estas longitudes.' : 'Como supera 1, ningún código prefijo cabe en el árbol.'}`,
          `Kraft's sum is $\\sum ${base}^{-l_i}=${total.toFixed(4)}$. ${total <= 1 + 1e-9 ? 'Since it is at most 1, an instantaneous code with these lengths exists.' : 'Since it exceeds 1, no prefix-free code fits on the tree.'}`,
        ),
      )
    },
  },
  {
    id: 'classify',
    topic: 'source',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const words = rng.pick([
        ['0', '01', '011', '0111'],
        ['0', '10', '110', '111'],
        ['1', '10', '100', '000'],
        ['0', '01', '10', '11'],
        ['00', '01', '10', '110', '111'],
        ['0', '11', '010', '101'],
        ['01', '10', '001', '111'],
      ])
      const kind = classify(words)
      const instant = rng.chance(0.5)
      const answers =
        locale === 'es'
          ? {
              instantaneous:
                'Ninguna palabra es prefijo de otra, así que es instantáneo.',
              unique:
                'Alguna palabra es prefijo de otra, de modo que no es instantáneo. Aun así, ninguna secuencia admite dos descomposiciones distintas.',
              ambiguous:
                'Existe alguna secuencia de dígitos que se puede dividir en palabras de dos maneras distintas.',
            }
          : {
              instantaneous:
                'No word begins another one, so it is instantaneous.',
              unique:
                'Some word begins another one, so it is not instantaneous. Even so, no string of digits can be split into words in two ways.',
              ambiguous:
                'Some string of digits can be split into words in two different ways.',
            }
      return judge(
        `El código $\\{${list(words)}\\}$ es ${instant ? 'instantáneo' : 'de decodificación única'}.`,
        instant ? kind === 'instantaneous' : kind !== 'ambiguous',
        answers[kind],
      )
    },
  },
  {
    id: 'uniform-huffman',
    topic: 'source',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const n = rng.pick([4, 5, 6, 8, 12, 16])
      const p = Array.from({ length: n }, () => 1 / n)
      const mean = averageLength(p, huffman(p).lengths)
      return judge(
        `Un código de Huffman binario para ${n} símbolos equiprobables tiene eficiencia 1.`,
        Math.abs(mean - Math.log2(n)) < 1e-9,
        t(
          `$H=\\log_2 ${n}=${comma(Math.log2(n), 3)}$ y $\\bar l=${comma(mean, 3)}$. Solo coinciden cuando todas las probabilidades son potencias de $\\tfrac12$.`,
          `$H=\\log_2 ${n}=${Math.log2(n).toFixed(3)}$ and $\\bar l=${mean.toFixed(3)}$. They agree only when every probability is a power of $\\tfrac12$.`,
        ),
      )
    },
  },
  {
    id: 'below-entropy',
    topic: 'source',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const H = rng.pick([1.8, 2.1, 2.4, 2.7])
      const base = rng.pick([2, 3])
      const bound = H / Math.log2(base)
      const mean = Math.floor((bound - 0.05) * 10) / 10
      return judge(
        `Para una fuente sin memoria de entropía $${short(H)}$ bits puede existir un código ${base === 2 ? 'binario' : 'ternario'} de decodificación única con longitud media $${short(mean)}$ dígitos por símbolo.`,
        false,
        t(
          `La longitud media es al menos $H/\\log_2 ${base}=${comma(bound, 3)}$ dígitos, y ${String(mean).replace('.', ',')} queda por debajo.`,
          `The average length is at least $H/\\log_2 ${base}=${bound.toFixed(3)}$ digits, and ${mean} is less.`,
        ),
      )
    },
  },
  fact(
    'mcmillan',
    'source',
    'Si existe un código de decodificación única con ciertas longitudes, también existe uno instantáneo con las mismas longitudes.',
    true,
    [
      'McMillan demostró que todo código de decodificación única cumple la desigualdad de Kraft, y esta basta para construir un código instantáneo.',
      "McMillan showed that every uniquely decodable code satisfies Kraft's inequality, and the inequality is enough to build an instantaneous code.",
    ],
  ),
  fact(
    'kraft-backwards',
    'source',
    'Todo código que cumple la desigualdad de Kraft es instantáneo.',
    false,
    [
      'Kraft solo comprueba las longitudes. El código $\\{0,01\\}$ la cumple aunque 0 es prefijo de 01. El teorema garantiza que existe algún código instantáneo con esas longitudes.',
      'Kraft checks only word lengths. The code $\\{0,01\\}$ satisfies it even though 0 is a prefix of 01. The theorem guarantees that some instantaneous code exists with those lengths.',
    ],
  ),
  fact(
    'likely-symbol',
    'source',
    'En una fuente de dos o más símbolos, si uno tiene probabilidad mayor que $0{,}5$, un código de Huffman binario le asigna una palabra de un solo dígito.',
    true,
    [
      'Como el resto de símbolos juntos suman menos de 0,5, este símbolo espera hasta la última agrupación y recibe una palabra de 1 bit.',
      'Because the remaining symbols together have probability under 0.5, this symbol waits until the final merge and gets a 1-bit code word.',
    ],
  ),
  fact(
    'arithmetic-order',
    'source',
    'En codificación aritmética con probabilidades fijas y símbolos independientes, el tamaño del intervalo final depende del orden de los símbolos del mensaje.',
    false,
    [
      'La anchura es el producto de las probabilidades, que no depende del orden. Lo que sí cambia es la posición del intervalo.',
      'The width is the product of the probabilities, and a product does not depend on the order. The position of the interval does.',
    ],
  ),
  fact(
    'lz-model',
    'source',
    'Para comprimir con LZ78, emisor y receptor deben conocer de antemano las probabilidades de los símbolos.',
    false,
    [
      'Ambos construyen el mismo diccionario sobre la marcha a partir del propio texto.',
      'Both build the same dictionary from the text itself as it goes by.',
    ],
  ),
  fact(
    'lz-overlap',
    'source',
    'En LZ77, la longitud de una copia puede ser mayor que la distancia que se retrocede.',
    true,
    [
      'El receptor copia símbolo a símbolo, así que la copia puede alcanzar símbolos que acaba de escribir. Una racha larga de la misma letra se codifica así.',
      'The receiver copies one symbol at a time, so the copy can run into symbols it has just written. A long run of equal letters works this way.',
    ],
  ),
  fact(
    'suffix-free',
    'source',
    'Si ninguna palabra de un código es sufijo de otra, el código es de decodificación única.',
    true,
    [
      'Al leer los dígitos al revés ninguna palabra empieza por otra, así que toda secuencia admite una sola descomposición. Aun así puede no ser instantáneo, como ocurre con $\\{0,01,11\\}$.',
      'Read the digits backwards and no word begins another one, so the string splits in only one way. The code may still fail to be instantaneous, as $\\{0,01,11\\}$ does.',
    ],
  ),
  fact(
    'blocks',
    'source',
    'Al codificar con Huffman bloques cada vez más largos de una fuente sin memoria, la longitud media por símbolo se acerca a la entropía tanto como se quiera.',
    true,
    [
      'Con bloques de $n$ símbolos se cumple $H\\le \\bar l_n/n<H+1/n$ en binario.',
      'With blocks of $n$ symbols, $H\\le \\bar l_n/n<H+1/n$ for binary digits.',
    ],
  ),

  {
    id: 'huffman-length',
    topic: 'source',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick(SOURCES)
      const right = averageLength(p, huffman(p).lengths)
      const H = entropy(p)
      return choose(rng, locale, {
        statement: `Una fuente sin memoria emite símbolos con probabilidades $${setOf(p)}$. ¿Cuál es la longitud media de un código de Huffman binario, en dígitos por símbolo?`,
        right: m(comma(right, 2)),
        wrong: [
          H,
          averageLength(p, shannonLengths(p)),
          Math.ceil(Math.log2(p.length)),
          right + 0.1,
        ].map((v) => m(comma(v, 2))),
        why: t(
          `Agrupa repetidamente las dos probabilidades menores. Los nodos internos valen ${joins(p, 2, 'es').join('; ')}, y suman $\\bar l=${comma(right, 2)}$ (entropía $H=${comma(H, 2)}$).`,
          `Repeatedly merge the two smallest probabilities. The internal-node sums are ${list(joins(p, 2, 'en'))}, summing to $\\bar l=${right.toFixed(2)}$ (entropy $H=${H.toFixed(2)}$).`,
        ),
      })
    },
  },
  {
    id: 'huffman-ternary',
    topic: 'source',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick([
        [0.3, 0.25, 0.2, 0.15, 0.06, 0.04],
        [0.4, 0.2, 0.15, 0.15, 0.06, 0.04],
        [0.35, 0.25, 0.15, 0.1, 0.09, 0.06],
        [0.5, 0.2, 0.12, 0.1, 0.05, 0.03],
      ])
      const right = averageLength(p, huffman(p, 3).lengths)
      const binary = averageLength(p, huffman(p).lengths)
      // Joining three from the start leaves the root with two branches.
      const careless = 1 + sum(joinWithoutFiller(p))
      return choose(rng, locale, {
        statement: `Una fuente sin memoria emite seis símbolos con probabilidades $${setOf(p)}$. ¿Cuál es la longitud media mínima de un código instantáneo ternario, en dígitos por símbolo?`,
        right: m(comma(right, 2)),
        wrong: [
          careless,
          entropy(p) / Math.log2(3),
          binary,
          binary / Math.log2(3),
        ].map((v) => m(comma(v, 2))),
        why: t(
          `Las agrupaciones ternarias reducen los nodos de dos en dos, así que 6 símbolos necesitan un símbolo ficticio de probabilidad 0. Los nodos internos valen ${joins(p, 3, 'es').join('; ')}, que suman ${right.toFixed(2).replace('.', ',')}. Omitir el ficticio deja una rama vacía en la raíz y da ${careless.toFixed(2).replace('.', ',')}.`,
          `Ternary merges reduce the node count by 2 each step, so 6 symbols need one probability-0 dummy. The internal-node sums are ${list(joins(p, 3, 'en'))}, totaling ${right.toFixed(2)}. Skipping the dummy leaves an empty branch at the root and gives ${careless.toFixed(2)}.`,
        ),
      })
    },
  },
  {
    id: 'huffman-quaternary',
    topic: 'source',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick([
        [0.3, 0.25, 0.2, 0.15, 0.06, 0.04],
        [0.35, 0.2, 0.15, 0.15, 0.1, 0.05],
        [0.3, 0.2, 0.2, 0.15, 0.15],
        [0.4, 0.2, 0.15, 0.13, 0.12],
      ])
      const { fillers, lengths } = huffman(p, 4)
      const mean = averageLength(p, lengths)
      const H = entropy(p)
      const right = H / (2 * mean)
      const binary = H / averageLength(p, huffman(p).lengths)
      return choose(rng, locale, {
        statement: `Una fuente sin memoria emite ${p.length} símbolos con probabilidades $${setOf(p)}$ y se codifica con Huffman para un canal cuaternario. ¿Cuál es la eficiencia de la codificación?`,
        right: m(comma(right, 2)),
        wrong: [binary, H / 2 / 2, right + 0.07, right - 0.06]
          .filter((v) => v < 1)
          .map((v) => m(comma(v, 2))),
        why: t(
          `Las agrupaciones cuaternarias requieren ${fillers === 1 ? 'un símbolo ficticio de probabilidad 0' : 'dos símbolos ficticios de probabilidad 0'}. Los nodos internos valen ${joins(p, 4, 'es').join('; ')}, lo que da $\\bar l=${comma(mean, 2)}$ dígitos cuaternarios. Como cada dígito lleva $\\log_2 4=2$ bits, $\\eta=${comma(H, 3)}/(2\\cdot ${comma(mean, 2)})=${comma(right, 2)}$.`,
          `Quaternary merges require ${fillers === 1 ? 'one probability-0 dummy' : 'two probability-0 dummies'}. The internal-node sums are ${list(joins(p, 4, 'en'))}, giving $\\bar l=${mean.toFixed(2)}$ quaternary digits. Because each digit carries $\\log_2 4=2$ bits, $\\eta=${H.toFixed(3)}/(2\\cdot ${mean.toFixed(2)})=${right.toFixed(2)}$.`,
        ),
      })
    },
  },
  {
    id: 'derived-huffman',
    topic: 'source',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [a, b] = rng.pick([
        [2, 2],
        [2, 3],
        [3, 3],
        [2, 4],
        [3, 4],
      ] satisfies [[number, number], ...[number, number][]])
      const counts = Array.from({ length: a + b - 1 }, () => 0)
      for (let i = 0; i < a; i++) {
        for (let j = 0; j < b; j++) counts[i + j] = (counts[i + j] ?? 0) + 1
      }
      const all = a * b
      const p = counts.map((c) => c / all)
      const right = averageLength(p, huffman(p).lengths)
      return choose(rng, locale, {
        statement: `$X$ es equiprobable en $\\{1,\\ldots,${a}\\}$, $Y$ es equiprobable en $\\{1,\\ldots,${b}\\}$ y son independientes. Se codifica con Huffman binario la suma $S=X+Y$. ¿Cuál es la longitud media, en dígitos por símbolo?`,
        right: m(comma(right, 3)),
        wrong: [
          entropy(p),
          Math.log2(all),
          Math.ceil(Math.log2(p.length)),
          right + 0.125,
          right - 0.1,
        ].map((v) => m(comma(v, 3))),
        why: t(
          `Primero halla la distribución de la fuente que se codifica. Las sumas de 2 a ${a + b} tienen probabilidades ${list(counts.map((c) => `$${c}/${all}$`))}. Huffman da entonces $\\bar l=${comma(right, 3)}$, frente a una entropía de ${entropy(p).toFixed(3).replace('.', ',')}.`,
          `First find the source that is being coded. The sums from 2 to ${a + b} have probabilities ${list(counts.map((c) => `$${c}/${all}$`))}. Huffman then gives $\\bar l=${right.toFixed(3)}$, against an entropy of ${entropy(p).toFixed(3)}.`,
        ),
      })
    },
  },
  {
    id: 'extension',
    topic: 'source',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick([0.1, 0.2, 0.25, 0.3])
      const pairs = extension([1 - p, p], 2)
      const mean = averageLength(pairs, huffman(pairs).lengths)
      const H = entropy([1 - p, p])
      return choose(rng, locale, {
        statement: `Una fuente binaria sin memoria emite unos con probabilidad $${short(p)}$. Se codifica con Huffman por parejas de símbolos (extensión de orden 2). ¿Cuántos dígitos binarios se usan de media por cada símbolo de la fuente?`,
        right: m(comma(mean / 2, 3)),
        wrong: [mean, H, 1, mean / 2 + 0.05].map((v) => m(comma(v, 3))),
        why: t(
          `Las parejas tienen probabilidades ${pairs.map((v) => String(Number(v.toFixed(4))).replace('.', ',')).join('; ')}. Huffman gasta ${mean.toFixed(3).replace('.', ',')} dígitos por pareja, es decir ${(mean / 2).toFixed(3).replace('.', ',')} por símbolo. La entropía vale ${H.toFixed(3).replace('.', ',')}.`,
          `The pairs have probabilities ${list(pairs.map((v) => Number(v.toFixed(4))))}. Huffman gives ${mean.toFixed(3)} digits per pair, so ${(mean / 2).toFixed(3)} per symbol. The entropy is ${H.toFixed(3)}.`,
        ),
      })
    },
  },
  {
    id: 'arithmetic-interval',
    topic: 'source',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const model = rng.pick([
        [5, 3, 2],
        [6, 3, 1],
        [4, 4, 2],
        [7, 2, 1],
      ])
      const message = rng.shuffle([0, 1, 2]).slice(0, 2)
      message.push(rng.int(0, 1))
      const text = message.map((s) => 'ABC'[s]).join('')
      const show = (i: Interval | undefined) =>
        i === undefined
          ? ''
          : `$[${comma(toNumber(i.low, i.den), 3)};\\ ${comma(toNumber(i.high, i.den), 3)})$`
      const code = (w: readonly number[], msg: readonly number[]) =>
        arithmeticEncode(w, msg).at(-1)
      const mirrored = code(
        [...model].reverse(),
        message.map((s) => 2 - s),
      )
      const trace = arithmeticEncode(model, message).slice(1)
      return choose(rng, locale, {
        statement: `Los símbolos A, B y C tienen probabilidades $${model.map((w) => short(w / 10)).join(';\\ ')}$ y ocupan el intervalo $[0,1)$ en ese orden. ¿Qué intervalo corresponde a la secuencia ${text} en codificación aritmética?`,
        right: show(code(model, message)),
        wrong: [
          show(code(model, [...message].reverse())),
          show(mirrored),
          show(
            code(model, [message[0] ?? 0, message[2] ?? 0, message[1] ?? 0]),
          ),
          show(
            code(model, [message[1] ?? 0, message[0] ?? 0, message[2] ?? 0]),
          ),
        ],
        why: t(
          `Cada símbolo estrecha el intervalo actual según su fracción. Paso a paso: ${trace
            .map(
              (i, n) =>
                `${text[n] ?? ''} da $[${short(Number(toNumber(i.low, i.den).toFixed(3)))};\\ ${short(Number(toNumber(i.high, i.den).toFixed(3)))})$`,
            )
            .join(', ')}.`,
          `Each symbol narrows the current interval by its share. Step by step, ${trace
            .map(
              (i, n) =>
                `${text[n] ?? ''} gives $[${Number(toNumber(i.low, i.den).toFixed(3))},\\ ${Number(toNumber(i.high, i.den).toFixed(3))})$`,
            )
            .join(', ')}.`,
        ),
      })
    },
  },
  {
    id: 'lz77',
    topic: 'source',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const text = word(rng, 9)
      const tokens = lz77Encode(text)
      const pieces = tokens
        .map((tok) => text.slice(tok.at, tok.at + tok.length + 1))
        .join(' | ')
      return choose(rng, locale, {
        statement: `En LZ77, el par $(d,l)$ seguido de un símbolo indica cuánto se retrocede, cuántos símbolos se copian y qué símbolo se añade. ¿Qué texto produce ${formatLz77(tokens)}?`,
        right: lz77Decode(tokens),
        wrong: misreadings(rng, text),
        why: t(
          `Elemento a elemento el texto crece así: ${pieces}.`,
          `Token by token the text grows as ${pieces}.`,
        ),
      })
    },
  },
  {
    id: 'lz78',
    topic: 'source',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const text = word(rng, 10)
      const tokens = lz78Encode(text)
      return choose(rng, locale, {
        statement: `Una secuencia comprimida con LZ78 es ${formatLz78(tokens)}. El primer número de cada par es una entrada del diccionario, que empieza vacío, y 0 indica ninguna. ¿Cuál es el texto original?`,
        right: lz78Decode(tokens),
        wrong: misreadings(rng, text),
        why: t(
          `Concatenar las frases decodificadas (${list(tokens.map((tok) => tok.phrase))}) recupera el texto original.${tokens.at(-1)?.fresh === false ? ' La última frase ya estaba en el diccionario, algo que solo puede ocurrir al final de la entrada.' : ''}`,
          `Concatenating the decoded phrases (${list(tokens.map((tok) => tok.phrase))}) recovers the original text.${tokens.at(-1)?.fresh === false ? ' The final phrase already appeared in the dictionary, which can only happen at the end of the input.' : ''}`,
        ),
      })
    },
  },
]

/** Sums of ternary joins made without the empty symbol, root excluded. */
function joinWithoutFiller(p: readonly number[]): number[] {
  let nodes = [...p]
  const sums: number[] = []
  while (nodes.length > 3) {
    nodes.sort((a, b) => a - b)
    const made = sum(nodes.slice(0, 3))
    sums.push(made)
    nodes = [made, ...nodes.slice(3)]
  }
  return sums
}

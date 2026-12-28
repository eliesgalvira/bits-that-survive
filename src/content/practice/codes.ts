/** Block, cyclic and convolutional codes, and shift registers. */
import {
  ballSize,
  binomial,
  codeFromParity,
  codeWords,
  decode,
  encode,
  guarantees,
  isPerfect,
  minimumDistance,
} from '@/domain/block-code.ts'
import {
  convolutional,
  freeDistance,
  isCatastrophic,
  run,
  viterbi,
  type ConvolutionalCode,
} from '@/domain/convolutional.ts'
import {
  bitsOf,
  flip,
  showBits,
  weight,
  xor,
  type Bit,
  type BitMatrix,
  type Bits,
} from '@/domain/gf2.ts'
import { lcm } from '@/domain/modular.ts'
import {
  degree,
  divide,
  encodeCyclic,
  fromBits,
  generatesCyclic,
  isIrreducible,
  isPrimitive,
  mod,
  multiply,
  orderOfD,
  polyTex,
  registerOutput,
  stateAfter,
  type Poly,
} from '@/domain/poly2.ts'
import type { Rng } from '@/domain/random.ts'
import {
  choose,
  fact,
  judge,
  m,
  matrixTex,
  power,
  type Template,
} from '@/content/practice/kit.ts'

const CYCLIC = '/cyclic-codes'
const CONVOLUTIONAL = '/convolutional-codes'
const randomBits = (rng: Rng, n: number): Bit[] =>
  bitsOf(rng.int(1, 2 ** n - 1), n)

/** Distinct columns of weight two or more: a code with distance 3. */
function goodParity(rng: Rng, k: number, r: number): BitMatrix {
  const columns = Array.from({ length: 2 ** r }, (_, i) => bitsOf(i, r)).filter(
    (c) => weight(c) > 1,
  )
  return rng.shuffle(columns).slice(0, k)
}

/** Encoders with two memory cells whose taps include both ends. */
const ENCODERS: readonly [ConvolutionalCode, ...ConvolutionalCode[]] = [
  convolutional('111', '101'),
  convolutional('101', '111'),
  convolutional('100', '111'),
  convolutional('100', '101'),
  convolutional('110', '111'),
]
/** `V_1=U+S_1,\\ V_2=…` with S_1 the last bit and S_0 the one before it. */
const outputs = (code: ConvolutionalCode) =>
  code.generators
    .map(
      (g, j) =>
        `$V_${j + 1}=${g
          .flatMap((b, i) => (b === 1 ? [['U', 'S_1', 'S_0'][i] ?? ''] : []))
          .join('+')}$`,
    )
    .join(' y ')
const CELLS =
  'dos celdas de memoria, $S_1$ (el último bit) y $S_0$ (el anterior),'
const grouped = (path: readonly { readonly output: Bits }[]) =>
  path.map((t) => showBits(t.output)).join(' ')

export const codes: readonly Template[] = [
  {
    id: 'corrects',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const d = rng.int(3, 9)
      const { corrects } = guarantees(d)
      const claim = corrects + (rng.chance(0.5) ? 1 : 0)
      return judge(
        `Un código de distancia mínima ${d} puede corregir cualquier patrón de hasta ${claim} errores.`,
        claim <= corrects,
        `$\\lfloor (d_{\\min}-1)/2\\rfloor=\\lfloor ${d - 1}/2\\rfloor=${corrects}$. With one error more, another code word can be as close as the one sent, or closer.`,
      )
    },
  },
  {
    id: 'errors-and-erasures',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const d = rng.int(4, 9)
      const t = rng.int(1, 3)
      const most = Math.max(1, d - 1 - 2 * t)
      const s = Math.max(1, most + rng.int(0, 1))
      const ok = 2 * t + s < d
      return judge(
        `Un código de distancia mínima ${d} puede corregir a la vez ${t} ${t === 1 ? 'error' : 'errores'} y ${s} ${s === 1 ? 'borrón' : 'borrones'}.`,
        ok,
        `It needs $2t+s<d_{\\min}$, and here $2\\cdot ${t}+${s}=${2 * t + s}$. An error counts twice because its position is unknown.`,
      )
    },
  },
  {
    id: 'perfect',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const [n, k, e] = rng.pick([
        [7, 4, 1],
        [15, 11, 1],
        [31, 26, 1],
        [23, 12, 3],
        [5, 1, 2],
        [7, 1, 3],
        [15, 7, 2],
        [6, 3, 1],
        [10, 6, 1],
        [14, 10, 1],
        [21, 12, 2],
      ] satisfies [[number, number, number], ...[number, number, number][]])
      const ball = ballSize(n, e)
      return judge(
        `Un código binario $Cod(${n},${k})$ que corrige todos los patrones de hasta ${e} ${e === 1 ? 'error' : 'errores'} es perfecto.`,
        isPerfect(n, k, e),
        `Each code word requires a Hamming ball of ${ball} strings within radius ${e}, and the space allocates $2^{${n}}/2^{${k}}=${2 ** (n - k)}$ strings per word. A code is perfect when both counts match.`,
      )
    },
  },
  {
    id: 'hamming-bound',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const [n, k, e] = rng.pick([
        [10, 7, 1],
        [12, 8, 1],
        [16, 12, 1],
        [9, 5, 1],
        [15, 8, 2],
        [17, 9, 2],
        [11, 5, 2],
        [20, 15, 1],
      ] satisfies [[number, number, number], ...[number, number, number][]])
      const ball = ballSize(n, e)
      const room = 2 ** (n - k)
      return judge(
        `La cota de Hamming permite que un código binario $Cod(${n},${k})$ corrija todos los patrones de hasta ${e} ${e === 1 ? 'error' : 'errores'}.`,
        ball <= room,
        `The Hamming bound requires $${ball}\\le 2^{${n - k}}=${room}$, which is ${ball <= room ? 'satisfied, though that alone does not prove a code exists' : 'violated'}.`,
      )
    },
  },
  fact(
    'equal-columns',
    'codes',
    'Si la matriz de control $H$ de un código lineal binario tiene dos columnas iguales, el código no puede corregir todos los errores simples.',
    true,
    'Errors in those two positions leave the same syndrome. The two equal columns add up to zero, so there is a word of weight 2 and $d_{\\min}\\le 2$.',
  ),
  fact(
    'zero-word',
    'codes',
    'En un código lineal, la distancia mínima coincide con el menor peso de las palabras no nulas.',
    true,
    'The distance between two words is the weight of their difference, and in a linear code the difference is also a code word.',
  ),
  fact(
    'interleaving',
    'codes',
    'Entrelazar las palabras de un código por bloques aumenta su distancia mínima.',
    false,
    'The code does not change. Interleaving spreads a burst over several words. If the burst is not too long for the table, each word receives few enough errors to correct.',
  ),
  fact(
    'syndrome-word',
    'codes',
    'En un código lineal, el síndrome depende del error y también de la palabra transmitida.',
    false,
    '$s=(y+e)H^{\\mathsf T}=yH^{\\mathsf T}+eH^{\\mathsf T}=eH^{\\mathsf T}$, because every code word has a syndrome of zero.',
  ),
  {
    id: 'cyclic-length',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const g = rng.pick([
        0b1011n,
        0b1101n,
        0b111n,
        0b11111n,
        0b10011n,
        0b11101n,
      ])
      const order = orderOfD(g)
      const n = rng.chance(0.5)
        ? order * rng.int(1, 2)
        : order + rng.pick([1, 2, -1])
      return judge(
        `El polinomio $g(D)=${polyTex(g)}$ genera un código cíclico de longitud ${n}.`,
        generatesCyclic(g, n),
        `$g(D)$ has to divide $D^{${n}}+1$. The smallest length where that happens is ${order}, and the others are its multiples.`,
        CYCLIC,
      )
    },
  },
  {
    id: 'primitive',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const c = rng.pick([
        0b10011n,
        0b11001n,
        0b11111n,
        0b10101n,
        0b100101n,
        0b1001001n,
        0b1011n,
        0b1111n,
      ])
      const order = orderOfD(c)
      const top = 2 ** degree(c) - 1
      return judge(
        `El polinomio binario $${polyTex(c)}$ es primitivo.`,
        isPrimitive(c),
        isPrimitive(c)
          ? `It is irreducible and $D$ has order $2^{${degree(c)}}-1=${top}$.`
          : isIrreducible(c)
            ? `It is irreducible, but $D^{${order}}=1$ already, before $2^{${degree(c)}}-1=${top}$.`
            : 'It has a factor of lower degree, and a primitive polynomial must be irreducible.',
        CYCLIC,
      )
    },
  },
  {
    id: 'register-period',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const period = rng.pick([9, 21, 63, 10, 12, 18, 31, 42])
      const possible = 63 % period === 0
      return judge(
        `Un LFSR con polinomio de conexiones irreducible de grado 6 y estado inicial no nulo puede tener periodo ${period}.`,
        possible,
        `The period divides $2^6-1=63$, and ${period} ${possible ? 'does. An irreducible polynomial of degree 6 with that period exists' : 'does not'}.`,
        CYCLIC,
      )
    },
  },
  {
    id: 'bursts',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const g = rng.pick([0b10011n, 0b110101n, 0b100101n, 0b1011n])
      const r = degree(g)
      const length = r + rng.int(0, 1)
      return judge(
        `Un código polinómico con $g(D)=${polyTex(g)}$ detecta todas las ráfagas de longitud ${length}.`,
        length <= r,
        length <= r
          ? `A burst of length ${length} has form $D^i b(D)$ with $\\deg b(D) = ${length - 1} < \\deg g(D)$, so it cannot be divisible by $g(D)$.`
          : `A burst of length ${length} can match $g(D)$ itself and leave remainder 0. Detection is guaranteed only up to length ${r}.`,
        CYCLIC,
      )
    },
  },
  {
    id: 'odd-errors',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const g = rng.pick([0b110101n, 0b10011n, 0b11101n, 0b1011n, 0b10111n])
      const even = mod(g, 0b11n) === 0n
      const factor = divide(g, 0b11n).quotient
      return judge(
        `Un código polinómico con $g(D)=${polyTex(g)}$ detecta todos los patrones con un número impar de errores.`,
        even,
        even
          ? `$g(D)=(D+1)(${polyTex(factor)})$. Every multiple of $D+1$ has an even number of ones, so an odd pattern is never a multiple.`
          : '$g(D)$ has an odd number of ones, so it is itself an odd pattern that leaves no remainder.',
        CYCLIC,
      )
    },
  },
  fact(
    'register-transient',
    'codes',
    'Si el polinomio de conexiones de un LFSR es múltiplo de $D$, puede haber un estado inicial no nulo al que el registro no vuelve nunca.',
    true,
    'Multiplying by $D$ modulo $c(D)$ then has no inverse, and two states can lead to the same one. With $c(D)=D(D+1)$ the state 1 goes to $D$ and stays there.',
    CYCLIC,
  ),
  fact(
    'register-start',
    'codes',
    'El periodo de un LFSR con polinomio de conexiones primitivo depende de cuál sea su estado inicial no nulo.',
    false,
    'All the nonzero states belong to one cycle of length $2^r-1$. Another starting state only shifts the sequence.',
    CYCLIC,
  ),
  {
    id: 'catastrophic',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const code = rng.pick([
        convolutional('111', '101'),
        convolutional('110', '101'),
        convolutional('110', '011'),
        convolutional('100', '111'),
      ])
      const bad = isCatastrophic(code)
      return judge(
        `El codificador convolucional con ${CELLS} y salidas ${outputs(code)} es catastrófico.`,
        bad,
        bad
          ? 'Both outputs, written as polynomials, share the factor $D+1$. An endless run of ones then produces only a few ones at the output.'
          : 'The two outputs, written as polynomials, share no factor, so a few channel errors cannot cause endless decoding errors.',
        CONVOLUTIONAL,
      )
    },
  },
  {
    id: 'trellis-states',
    topic: 'codes',
    kind: 'truth',
    make: (rng) => {
      const cells = rng.int(3, 6)
      const truth = rng.chance(0.5)
      return judge(
        `El enrejado de un codificador convolucional binario con un bit de entrada y ${cells} celdas de memoria tiene ${truth ? 2 ** cells : 2 * cells} estados.`,
        truth,
        `Each cell holds 0 or 1, so there are $2^{${cells}}=${2 ** cells}$ states. Viterbi keeps one path for each.`,
        CONVOLUTIONAL,
      )
    },
  },

  {
    id: 'syndrome',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const [k, r] = rng.pick([
        [3, 3],
        [4, 3],
      ] satisfies [[number, number], ...[number, number][]])
      const code = codeFromParity(goodParity(rng, k, r))
      const x = randomBits(rng, k)
      const at = rng.int(0, k - 1)
      const z = encode(code, x).map((b, i) => (i === at ? flip(b) : b))
      const out = decode(code, z)
      const others = Array.from({ length: k }, (_, i) =>
        showBits(z.slice(0, k).map((b, j) => (i === j ? flip(b) : b))),
      )
      return choose(rng, {
        statement: `La matriz de control de un código binario sistemático es $H=${matrixTex(code.H)}$, con los ${k} dígitos de usuario al principio. Se recibe $${showBits(z)}$ y se corrige un error como máximo. ¿Qué mensaje se entrega?`,
        right: showBits(out.word.slice(0, k)),
        wrong: [showBits(z.slice(0, k)), ...rng.shuffle(others)],
        why: `The syndrome is ${showBits(out.syndrome)}, column ${at + 1} of $H$. Flip bit ${at + 1} and read the first ${k}.`,
      })
    },
  },
  {
    id: 'distance',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const k = rng.int(2, 3)
      const r = rng.int(3, 4)
      const code = codeFromParity(
        Array.from({ length: k }, () => randomBits(rng, r)),
      )
      const d = minimumDistance(code)
      const lightest = codeWords(code).find((w) => weight(w) === d) ?? []
      const rows = Math.min(...code.G.map(weight))
      return choose(rng, {
        statement: `¿Cuál es la distancia mínima del código binario de matriz generadora $G=${matrixTex(code.G)}$?`,
        right: m(String(d)),
        wrong: [rows, d + 1, r + 1, d - 1, d + 2]
          .filter((v) => v > 0)
          .map((v) => m(String(v))),
        why: `List the $2^${k}-1=${2 ** k - 1}$ nonzero words and take the smallest weight. The word ${showBits(lightest)} has weight ${d}. The rows alone are not enough, because their sums can be lighter.`,
      })
    },
  },
  {
    id: 'user-error',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const r = rng.int(3, 5)
      const n = 2 ** r - 1
      const e = rng.int(3, 6)
      const p = 10 ** -e
      const pairs = binomial(n, 2)
      return choose(rng, {
        statement: `Un código de Hamming con ${r} dígitos de redundancia trabaja como corrector sobre un canal binario simétrico con $p=10^{-${e}}$. ¿Cuál es, aproximadamente, la probabilidad de error de bit que ve el usuario?`,
        right: m(power((3 / n) * pairs * p ** 2)),
        wrong: [
          m(power(pairs * p ** 2)),
          m(power((2 / n) * pairs * p ** 2)),
          m(power((1 / n) * pairs * p ** 2)),
        ],
        why: `The length is ${n}. For small $p$, the leading term for two errors is $\\binom{${n}}{2}p^2=${pairs}\\,p^2$, and the decoder then flips a third bit. Those three wrong bits are spread over ${n} positions, so multiply by $3/${n}$.`,
      })
    },
  },
  {
    id: 'erasures',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const r = rng.int(3, 5)
      const n = 2 ** r - 1
      const e = rng.int(2, 5)
      const p = 10 ** -e
      return choose(rng, {
        statement: `Un código de Hamming de longitud ${n} se usa en un canal que no comete errores, pero borra cada bit con probabilidad $10^{-${e}}$. ¿Cuál es, aproximadamente, la probabilidad de que una palabra tenga más borrones de los que el código garantiza recuperar?`,
        right: m(power(binomial(n, 3) * p ** 3)),
        wrong: [
          m(power(binomial(n, 2) * p ** 2)),
          m(power(n * p)),
          m(power((3 / n) * binomial(n, 3) * p ** 3)),
        ],
        why: `With $d_{\\min}=3$ the code always recovers two erasures. Exceeding the guarantee starts at three erasures, whose leading term for small $p$ is $\\binom{${n}}{3}p^3=${binomial(n, 3)}\\,p^3$.`,
      })
    },
  },
  {
    id: 'undetectable',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const q = rng.pick([2, 3])
      const k = rng.int(3, 7)
      const n = k + rng.int(3, 5)
      return choose(rng, {
        statement: `¿Cuántos patrones de error no nulos son indetectables para un código lineal ${q === 2 ? 'binario' : 'ternario'} $Cod(${n},${k})$?`,
        right: m(String(q ** k - 1)),
        wrong: [q ** (n - k) - 1, q ** k, q ** n - q ** k].map((v) =>
          m(String(v)),
        ),
        why: `An error goes undetected whenever $e$ is a nonzero code word. Excluding the all-zero word leaves $${q}^{${k}}-1=${q ** k - 1}$ undetectable error patterns.`,
      })
    },
  },
  {
    id: 'crc',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const g = rng.pick([0b1011n, 0b1101n, 0b10011n, 0b11101n])
      const r = degree(g)
      const x = randomBits(rng, rng.int(4, 5))
      const { word, remainder } = encodeCyclic(x, g)
      const n = x.length + r
      const text = (w: Poly) => w.toString(2).padStart(n, '0')
      const parity = (rest: Poly) => text((word ^ remainder) | rest)
      const wrong = Array.from({ length: 2 ** r }, (_, i) => BigInt(i))
      const unshifted = mod(word >> BigInt(r), g)
      return choose(rng, {
        statement: `Un código polinómico sistemático tiene generador $g(D)=${polyTex(g)}$. ¿Qué palabra corresponde al mensaje ${showBits(x)}, con la potencia más alta a la izquierda?`,
        right: text(word),
        wrong: [
          parity(unshifted),
          ...rng.shuffle(wrong).slice(0, 4).map(parity),
        ],
        why: `Append ${r} zeros to the message and divide by $g(D)$. The remainder is $${polyTex(remainder)}$, and its ${r} bits take the place of the zeros.`,
        path: CYCLIC,
      })
    },
  },
  {
    id: 'register-state',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const c = rng.pick([0b10011n, 0b11001n, 0b100101n, 0b1011n, 0b1101n])
      const r = degree(c)
      const start = BigInt(rng.int(2, 2 ** r - 1))
      const period = 2 ** r - 1
      const steps = period * rng.int(20, 90) + rng.int(2, period - 1)
      const after = (n: number, from: Poly) => stateAfter(n, from, c)
      const right = after(steps, start)
      return choose(rng, {
        statement: `Un LFSR con polinomio de conexiones primitivo $c(D)=${polyTex(c)}$ parte del estado $S_0(D)=${polyTex(start)}$. ¿Cuál es su estado al cabo de ${steps} iteraciones?`,
        right: m(polyTex(right)),
        wrong: [
          after(steps % (period + 1), start),
          after(steps, 1n),
          after(steps + 1, start),
          after(steps + 2, start),
          after(steps + 3, start),
        ].map((s) => m(polyTex(s))),
        why: `The period is $2^{${r}}-1=${period}$, and ${steps} leaves a remainder of ${steps % period}. Then $D^{${steps % period}}\\,(${polyTex(start)})\\bmod c(D)=${polyTex(right)}$.`,
        path: CYCLIC,
      })
    },
  },
  {
    id: 'register-output',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const c = rng.pick([0b1011n, 0b1101n, 0b10011n, 0b11001n])
      const r = degree(c)
      const period = orderOfD(c)
      const start = BigInt(rng.int(1, 2 ** r - 1))
      const shown = registerOutput(start, c, 2 * r)
      const later = period * rng.int(2, 9) + rng.int(1, period - 1)
      const right = stateAfter(later, start, c)
      return choose(rng, {
        statement: `La salida de un LFSR con $c(D)=${polyTex(c)}$ es el coeficiente de $D^{${r - 1}}$ de su estado, que se lee antes de cada iteración. Los primeros bits de la salida son ${showBits(shown)}. ¿Cuál es el estado al cabo de ${later} iteraciones?`,
        right: m(polyTex(right)),
        wrong: [
          stateAfter(later, fromBits(shown.slice(0, r)), c),
          start,
          stateAfter(later + 1, start, c),
          stateAfter(later + 2, start, c),
          stateAfter(later + 3, start, c),
        ].map((s) => m(polyTex(s))),
        why: `Reading the first ${r} output bits as $O(D)=${polyTex(fromBits(shown.slice(0, r)))}$ and multiplying by $c(D)$ gives $${polyTex(multiply(fromBits(shown.slice(0, r)), c))}$. Taking terms from $D^{${r}}$ upward and shifting down by ${r} recovers $S_0(D)=${polyTex(start)}$. With period ${period}, ${later} leaves remainder ${later % period}, giving $D^{${later % period}}S_0(D)\\bmod c(D)=${polyTex(right)}$.`,
        path: CYCLIC,
      })
    },
  },
  {
    id: 'register-factor',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const inner = rng.pick([0b1011n, 0b1101n, 0b111n])
      const c = inner << 1n
      const period = orderOfD(inner)
      const steps = period * rng.int(20, 200) + rng.pick([0, 0, 1, 2])
      const left = steps % period
      const from = left === 0 ? period : left
      const right = stateAfter(steps, 1n, c)
      return choose(rng, {
        statement: `Un LFSR tiene polinomio de conexiones $c(D)=D(${polyTex(inner)})$ y estado inicial $S_0(D)=1$. ¿Cuál es su estado al cabo de ${steps} iteraciones?`,
        right: m(polyTex(right)),
        wrong: [
          stateAfter(left, 1n, c),
          stateAfter(left + 1, 1n, c),
          stateAfter(left + 2, 1n, c),
          stateAfter(steps, 1n, inner),
          stateAfter(left + 3, 1n, c),
        ].map((s) => m(polyTex(s))),
        why: `$${polyTex(inner)}$ has period ${period}. The factor $D$ keeps the register from ever returning to 1, so the states repeat only from tick 1 on. ${steps} is ${from} plus a multiple of ${period}, and $D^{${from}}\\bmod c(D)=${polyTex(right)}$.`,
        path: CYCLIC,
      })
    },
  },
  {
    id: 'register-sum',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const [a, b] = rng.pick([
        [0b10011n, 0b1011n],
        [0b10011n, 0b111n],
        [0b11111n, 0b1101n],
        [0b11111n, 0b111n],
        [0b11001n, 0b11111n],
        [0b100101n, 0b111n],
      ] satisfies [[Poly, Poly], ...[Poly, Poly][]])
      const pa = orderOfD(a)
      const pb = orderOfD(b)
      return choose(rng, {
        statement: `Se suman módulo 2 las salidas de dos LFSR con polinomios de conexiones irreducibles $${polyTex(a)}$ y $${polyTex(b)}$. Ambos parten de estados no nulos. ¿Cuál es el periodo de la secuencia resultante?`,
        right: m(String(lcm(pa, pb))),
        wrong: [
          (2 ** degree(a) - 1) * (2 ** degree(b) - 1),
          pa + pb,
          2 ** (degree(a) + degree(b)) - 1,
          Math.max(pa, pb),
          pa * pb,
        ].map((v) => m(String(v))),
        why: `The first register has period ${pa} and the second ${pb}. The polynomials share no factor, so the sum repeats after their least common multiple, ${lcm(pa, pb)}.`,
        path: CYCLIC,
      })
    },
  },
  {
    id: 'convolve',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const code = rng.pick(ENCODERS)
      const x = randomBits(rng, 5)
      const path = run(code, x, false)
      const swapped = {
        ...code,
        generators: code.generators.map((g) => [
          g[0] ?? 0,
          g[2] ?? 0,
          g[1] ?? 0,
        ]),
      } satisfies ConvolutionalCode
      const crossed = {
        ...code,
        generators: [...code.generators].reverse(),
      } satisfies ConvolutionalCode
      return choose(rng, {
        statement: `Un codificador convolucional con ${CELLS} tiene salidas ${outputs(code)}. Parte del estado 00 y recibe ${showBits(x)}. ¿Qué secuencia envía?`,
        right: grouped(path),
        wrong: [
          grouped(run(swapped, x, false)),
          grouped(run(crossed, x, false)),
          grouped(run(code, [...x].reverse(), false)),
          grouped(run(code, [...x.slice(0, 4), flip(x[4] ?? 0)], false)),
          grouped(run(code, [flip(x[0] ?? 0), ...x.slice(1)], false)),
        ],
        why: `The register goes through the states ${path.map((t) => t.from.toString(2).padStart(2, '0')).join(', ')}. At each tick add the bits that each output is wired to.`,
        path: CONVOLUTIONAL,
      })
    },
  },
  {
    id: 'free-distance',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const code = rng.pick([
        ...ENCODERS,
        convolutional('100', '101', '111'),
        convolutional('111', '111', '101'),
      ])
      const d = freeDistance(code)
      return choose(rng, {
        statement: `¿Cuál es la distancia libre del código convolucional con ${CELLS} y salidas ${outputs(code)}?`,
        right: m(String(d)),
        wrong: rng
          .shuffle([d - 1, d + 1, d + 2, d - 2])
          .filter((v) => v > 0)
          .map((v) => m(String(v))),
        why: `Take the paths that leave state 00 and return to it, and count the ones they send. The input 100 gives ${grouped(run(code, [1]))}. No path has fewer than ${d} ones.`,
        path: CONVOLUTIONAL,
      })
    },
  },
  {
    id: 'viterbi',
    topic: 'codes',
    kind: 'choice',
    make: (rng) => {
      const code = rng.pick([ENCODERS[0], convolutional('101', '111')])
      const x = randomBits(rng, 3)
      const sent = run(code, x).map((t) => t.output)
      const first = rng.int(0, 4)
      const second = rng.int(first + 1, 9)
      const received = sent.map((o, t) =>
        xor(
          o,
          o.map((_, i) =>
            2 * t + i === first || 2 * t + i === second ? 1 : 0,
          ),
        ),
      )
      const result = viterbi(code, received)
      const flips = rng
        .shuffle([0b001, 0b010, 0b100, 0b011, 0b110])
        .map((e) => showBits(xor(x, bitsOf(e, 3))))
      return choose(rng, {
        statement: `Un codificador convolucional con ${CELLS} tiene salidas ${outputs(code)}. Desde el estado 00 codifica 3 bits de mensaje y dos ceros finales. Se recibe ${received.map(showBits).join(' ')}. El canal es binario simétrico y sin memoria, con $0<p<\\tfrac12$, y todos los mensajes son equiprobables. ¿Cuál es el mensaje más probable?`,
        right: showBits(result.input.slice(0, 3)),
        wrong: flips,
        why: `The message ${showBits(x)} sends ${sent.map(showBits).join(' ')}, at distance ${result.metric} from what arrived. The free distance is ${freeDistance(code)}, so with two errors every other path is farther away.`,
        path: CONVOLUTIONAL,
      })
    },
  },
]

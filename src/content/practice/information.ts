/** Entropy and channel capacity. */
import { binaryEntropy, entropy } from '@/domain/entropy.ts'
import {
  choose,
  comma,
  fact,
  judge,
  m,
  matrixTex,
  short,
  type Template,
} from '@/content/practice/kit.ts'
import { translator } from '@/lib/locale-context.ts'

const h = binaryEntropy

export const information: readonly Template[] = [
  {
    id: 'max-entropy',
    topic: 'entropy',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const n = rng.pick([5, 6, 7, 9, 10, 12])
      const max = Math.log2(n)
      const value =
        Math.round((max + (rng.chance(0.5) ? 0.15 : -0.15)) * 10) / 10
      return judge(
        `Una fuente sin memoria con ${n} símbolos puede tener una entropía de $${short(value)}$ bits por símbolo.`,
        value <= max,
        t(
          `La entropía de ${n} símbolos es como mucho $\\log_2 ${n}=${comma(max, 3)}$ bits (cuando son equiprobables), y se puede alcanzar cualquier valor desde 0 hasta ese máximo.`,
          `The entropy of ${n} symbols is at most $\\log_2 ${n}=${max.toFixed(3)}$ bits (achieved when uniform), and any value from 0 up to that maximum is attainable.`,
        ),
      )
    },
  },
  {
    id: 'coarser',
    topic: 'entropy',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [n, k] = rng.pick([
        [8, 2],
        [12, 3],
        [12, 4],
        [16, 4],
        [24, 3],
        [20, 5],
      ] satisfies [[number, number], ...[number, number][]])
      const truth = rng.chance(0.5)
      const claim = truth ? n / k : k
      const honest = claim === n / k
      return judge(
        `Sea $X$ equiprobable en $\\{0,1,\\ldots,${n - 1}\\}$ y sea $Y=X\\bmod ${k}$. Entonces $H(X\\mid Y)=\\log_2 ${claim}$ bits.`,
        honest,
        t(
          `Conocido el resto, quedan ${n / k} valores equiprobables posibles para $X$, así que $H(X\\mid Y)=\\log_2 ${n / k}$. El valor $\\log_2 ${k}$ corresponde a $H(Y)$.`,
          `Once the remainder is known, ${n / k} equally likely values of $X$ are left, so $H(X\\mid Y)=\\log_2 ${n / k}$. The value $\\log_2 ${k}$ is $H(Y)$.`,
        ),
      )
    },
  },
  fact(
    'joint-sum',
    'entropy',
    'Para cualquier par de variables aleatorias se cumple $H(X,Y)=H(X)+H(Y)$.',
    false,
    [
      'Solo se cumple cuando son independientes. En general $H(X,Y)=H(X)+H(Y\\mid X)\\le H(X)+H(Y)$.',
      'It holds only when they are independent. In general $H(X,Y)=H(X)+H(Y\\mid X)\\le H(X)+H(Y)$.',
    ],
  ),
  fact(
    'symmetric-conditionals',
    'entropy',
    'Si $H(X)=H(Y)$, entonces $H(X\\mid Y)=H(Y\\mid X)$.',
    true,
    [
      'La regla de la cadena da $H(X\\mid Y)=H(X,Y)-H(Y)$ y $H(Y\\mid X)=H(X,Y)-H(X)$. Como $H(X)=H(Y)$, ambas entropías condicionadas coinciden.',
      'The chain rule gives $H(X\\mid Y)=H(X,Y)-H(Y)$ and $H(Y\\mid X)=H(X,Y)-H(X)$. Since $H(X)=H(Y)$, both conditional entropies agree.',
    ],
  ),
  fact(
    'one-value',
    'entropy',
    'Conocer que $Y$ ha tomado un valor concreto $y$ nunca aumenta la incertidumbre sobre $X$, es decir, $H(X\\mid Y=y)\\le H(X)$ para todo $y$.',
    false,
    [
      'Solo está garantizado en promedio sobre todos los valores de $y$, $H(X\\mid Y)\\le H(X)$. Una fila concreta de la tabla puede ser más uniforme que la marginal.',
      'Only the average over all $y$ is guaranteed, $H(X\\mid Y)\\le H(X)$. One particular row of the table can be more uniform than the marginal.',
    ],
  ),
  fact('function', 'entropy', 'Si $Y=f(X)$, entonces $H(Y)\\le H(X)$.', true, [
    'Al quedar $Y$ determinada por $X$, $H(X,Y)=H(X)$. Además $H(X,Y)=H(Y)+H(X\\mid Y)$ y el último término no es negativo.',
    'With $Y$ fixed by $X$, $H(X,Y)=H(X)$. Also $H(X,Y)=H(Y)+H(X\\mid Y)$ and the last term is not negative.',
  ]),
  fact(
    'memory',
    'entropy',
    'Una fuente con memoria tiene más entropía por símbolo que la fuente sin memoria con las mismas probabilidades de símbolo.',
    false,
    [
      'Conocer el pasado solo puede reducir la incertidumbre media sobre el símbolo siguiente. La entropía de la fuente coincide con la de un símbolo aislado cuando el pasado no aporta información sobre él.',
      'Knowing the past can only reduce the average uncertainty about the next symbol. The entropy rate equals the single-symbol entropy when the entire past provides no information about that symbol.',
    ],
  ),
  fact(
    'determined',
    'entropy',
    'Si $X$ determina a $Y$, entonces $I(X;Y)=H(Y)$.',
    true,
    [
      '$I(X;Y)=H(Y)-H(Y\\mid X)$, y $H(Y\\mid X)=0$ cuando $X$ fija el valor de $Y$.',
      '$I(X;Y)=H(Y)-H(Y\\mid X)$, and $H(Y\\mid X)=0$ when $X$ fixes $Y$.',
    ],
  ),
  {
    id: 'two-flips',
    topic: 'entropy',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick([0.1, 0.2, 0.25, 0.3, 0.4])
      const dist = [(1 - p) ** 2, 2 * p * (1 - p), p ** 2]
      const right = entropy(dist)
      return choose(rng, locale, {
        statement: `Una fuente binaria sin memoria emite unos con probabilidad $${short(p)}$. Sea $S$ el número de unos en dos símbolos consecutivos. ¿Cuánto vale $H(S)$, en bits?`,
        right: m(comma(right, 3)),
        wrong: [2 * h(p), h(p), Math.log2(3), right + 0.12].map((v) =>
          m(comma(v, 3)),
        ),
        why: t(
          `$S$ toma los valores 0, 1 y 2 con probabilidades ${dist.map((v) => m(comma(v, 4))).join(', ')}, cuya entropía es ${right.toFixed(3).replace('.', ',')} bits. $2h(p)=${comma(2 * h(p), 3)}$ es la entropía del par ordenado, que distingue 01 de 10.`,
          `$S$ takes the values 0, 1 and 2 with probabilities ${dist.map((v) => m(v.toFixed(4))).join(', ')}, and their entropy is ${right.toFixed(3)} bits. $2h(p)=${(2 * h(p)).toFixed(3)}$ is the entropy of the ordered pair, which tells 01 and 10 apart.`,
        ),
      })
    },
  },
  {
    id: 'markov',
    topic: 'entropy',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [a, b] = rng.pick([
        [0.1, 0.3],
        [0.2, 0.4],
        [0.1, 0.4],
        [0.2, 0.3],
        [0.3, 0.6],
      ] satisfies [[number, number], ...[number, number][]])
      const zero = b / (a + b)
      const right = zero * h(a) + (1 - zero) * h(b)
      return choose(rng, locale, {
        statement: `Una fuente de Markov binaria pasa de 0 a 1 con probabilidad $${short(a)}$ y de 1 a 0 con probabilidad $${short(b)}$. ¿Cuál es su entropía, en bits por símbolo?`,
        right: m(comma(right, 3)),
        wrong: [
          (h(a) + h(b)) / 2,
          h(zero),
          (1 - zero) * h(a) + zero * h(b),
          h(a) + h(b),
        ].map((v) => m(comma(v, 3))),
        why: t(
          `En régimen estacionario, la fuente está en el estado 0 una fracción $${short(b)}/(${short(a)}+${short(b)})=${comma(zero, 3)}$ del tiempo. Ponderar las dos entropías de fila da $${comma(zero, 3)}\\,h(${short(a)})+${comma(1 - zero, 3)}\\,h(${short(b)})=${comma(right, 3)}$ bits.`,
          `In stationary equilibrium, the source is in state 0 a fraction $${b}/(${a}+${b})=${zero.toFixed(3)}$ of the time. Weighting the two row entropies gives $${zero.toFixed(3)}\\,h(${a})+${(1 - zero).toFixed(3)}\\,h(${b})=${right.toFixed(3)}$ bits.`,
        ),
      })
    },
  },

  {
    id: 'symmetric-matrix',
    topic: 'channel',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [a, b, c] = rng.pick([
        [0.7, 0.2, 0.1],
        [0.5, 0.3, 0.2],
        [0.6, 0.3, 0.1],
      ] satisfies [[number, number, number], ...[number, number, number][]])
      const truth = rng.chance(0.5)
      const rows = truth
        ? [
            [a, b, c],
            [c, a, b],
            [b, c, a],
          ]
        : [
            [a, b, c],
            [b, a, c],
            [a, c, b],
          ]
      return judge(
        `El canal con matriz de probabilidades de transición $${matrixTex(rows.map((r) => r.map(short)))}$ es simétrico.`,
        truth,
        truth
          ? t(
              'Cada fila es una permutación de las demás, y lo mismo ocurre con cada columna.',
              'Every row is a permutation of the others, and so is every column.',
            )
          : t(
              'Las filas son permutaciones unas de otras, pero las columnas no, y ni siquiera suman lo mismo.',
              'The rows are permutations of each other, but the columns are not, and they do not even add up to the same total.',
            ),
      )
    },
  },
  {
    id: 'erasure',
    topic: 'channel',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const e = rng.pick([0.1, 0.15, 0.2, 0.25, 0.3])
      const truth = rng.chance(0.5)
      const claim = truth ? 1 - e : 1 - h(e)
      return judge(
        `Un canal binario con borrones que borra cada bit con probabilidad $${short(e)}$ y no comete errores tiene una capacidad de $${comma(claim, 3)}$ bits por uso.`,
        truth,
        t(
          `Se borra una fracción ${String(e).replace('.', ',')} de los bits y el resto llega intacto, así que $C=1-${short(e)}=${comma(1 - e, 2)}$. La fórmula $1-h(p)$ es para un canal binario simétrico donde se desconocen las posiciones erróneas.`,
          `A fraction ${e} of bits are erased and the rest arrive intact, so $C=1-${e}=${(1 - e).toFixed(2)}$. The formula $1-h(p)$ is for a binary symmetric channel where error positions are unknown.`,
        ),
      )
    },
  },
  {
    id: 'series-error',
    topic: 'channel',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick([0.1, 0.2, 0.05])
      const truth = rng.chance(0.5)
      const claim = truth ? 2 * p * (1 - p) : 1 - (1 - p) ** 2
      return judge(
        `Dos canales binarios simétricos en serie, ambos con probabilidad de error $${short(p)}$, equivalen a uno con probabilidad de error $${short(claim)}$.`,
        truth,
        t(
          `Un bit sale invertido cuando lo altera exactamente una de las dos etapas: $2\\cdot ${short(p)}\\cdot ${short(1 - p)}=${comma(2 * p * (1 - p), 4)}$. Dos inversiones se cancelan.`,
          `A bit comes out flipped when exactly one stage flips it, giving $2\\cdot ${p}\\cdot ${1 - p}=${(2 * p * (1 - p)).toFixed(4)}$. Two flips cancel.`,
        ),
      )
    },
  },
  {
    id: 'alphabet-bound',
    topic: 'channel',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [x, y] = rng.pick([
        [8, 3],
        [3, 8],
        [6, 4],
        [5, 9],
        [4, 7],
      ] satisfies [[number, number], ...[number, number][]])
      const small = Math.min(x, y)
      const over = rng.chance(0.5)
      const claim = Math.log2(small) + (over ? 0.2 : -0.2)
      return judge(
        `Un canal con ${x} símbolos de entrada y ${y} de salida puede tener una capacidad de $${comma(claim, 2)}$ bits por uso.`,
        !over,
        t(
          `La capacidad es como mucho $\\log_2 ${small}=${comma(Math.log2(small), 3)}$ bits, limitada por el alfabeto menor. Cualquier valor hasta ese máximo es alcanzable con una matriz adecuada.`,
          `The capacity is at most $\\log_2 ${small}=${Math.log2(small).toFixed(3)}$ bits, set by the smaller alphabet. Any value up to there can be reached with a suitable matrix.`,
        ),
      )
    },
  },
  {
    id: 'fits',
    topic: 'channel',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [p, capacity] = rng.pick([
        [0.11, 1 - h(0.11)],
        [0.05, 1 - h(0.05)],
        [0.02, 1 - h(0.02)],
      ] satisfies [[number, number], ...[number, number][]])
      const H = rng.pick([1.5, 1.75, 2.25])
      const speed = rng.pick([1000, 2000, 4000])
      const limit = (H * speed) / capacity
      const truth = rng.chance(0.5)
      const uses = Math.round((limit * (truth ? 1.2 : 0.8)) / 100) * 100
      return judge(
        `Una fuente sin memoria de entropía $${short(H)}$ bits por símbolo que emite ${speed} símbolos por segundo puede transmitirse con una probabilidad de error tan pequeña como se quiera por un canal binario simétrico de $p=${short(p)}$ que admite ${uses} bits por segundo.`,
        truth,
        t(
          `La fuente genera ${H * speed} bits de información por segundo. El canal admite $${uses}\\,(1-h(${short(p)}))=${Math.round(uses * capacity)}$, que es ${truth ? 'mayor, así que es posible' : 'menor, así que ningún código puede lograrlo'}.`,
          `The source produces ${H * speed} bits of information per second. The channel carries $${uses}\\,(1-h(${p}))=${Math.round(uses * capacity)}$, which is ${truth ? 'more, so it is possible' : 'less, so no code can do it'}.`,
        ),
      )
    },
  },
  fact(
    'always-flips',
    'channel',
    'Un canal binario simétrico con probabilidad de error $p=1$ tiene capacidad 0.',
    false,
    [
      'Un inversor determinista invierte todos los bits, así que el receptor los recupera sin ningún error. Su capacidad es 1 bit y solo cae a 0 en $p=\\tfrac12$.',
      'A deterministic inverter flips every bit, so the receiver can invert all outputs back with zero error. Capacity is 1 bit, dropping to 0 at $p=\\tfrac12$.',
    ],
  ),
  fact(
    'over-capacity',
    'channel',
    'Con bloques lo bastante largos se puede transmitir por encima de la capacidad con una probabilidad de error tan pequeña como se quiera.',
    false,
    [
      'El teorema de codificación de canal lo garantiza solo para tasas por debajo de $C$. Por encima de $C$, la probabilidad de error no puede hacerse arbitrariamente pequeña.',
      'The coding theorem promises this only for rates below $C$. Above it the error probability cannot be made small.',
    ],
  ),
  fact(
    'input-choice',
    'channel',
    'La capacidad de un canal depende de las probabilidades con las que se usan los símbolos de entrada.',
    false,
    [
      '$I(X;Y)$ depende de las probabilidades de entrada, mientras que la capacidad $C=\\max_{p(x)} I(X;Y)$ maximiza sobre todas las entradas y depende únicamente del canal.',
      '$I(X;Y)$ depends on the input probabilities, while capacity $C=\\max_{p(x)} I(X;Y)$ maximizes over all inputs and depends only on the channel.',
    ],
  ),
  fact(
    'equal-rows',
    'channel',
    'Si todas las filas de la matriz de un canal son iguales, su capacidad es 0.',
    true,
    [
      'La salida tiene la misma distribución sea cual sea la entrada, así que no aporta información sobre lo transmitido.',
      'The output has the same distribution whatever was sent, so it carries no information about the input.',
    ],
  ),
  {
    id: 'series-capacity',
    topic: 'channel',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [p, q] = rng.pick([
        [0.1, 0.05],
        [0.1, 0.2],
        [0.02, 0.1],
        [0.05, 0.15],
      ] satisfies [[number, number], ...[number, number][]])
      const total = p * (1 - q) + q * (1 - p)
      const right = 1 - h(total)
      return choose(rng, locale, {
        statement: `Dos canales binarios simétricos con probabilidades de error $${short(p)}$ y $${short(q)}$ se conectan en serie, sin nada entre ellos. ¿Cuál es la capacidad del conjunto, en bits por uso?`,
        right: m(comma(right, 3)),
        wrong: [
          Math.min(1 - h(p), 1 - h(q)),
          (1 - h(p)) * (1 - h(q)),
          1 - h(p + q),
          1 - total,
        ].map((v) => m(comma(v, 3))),
        why: t(
          `Dos BSC en cascada equivalen a un único BSC con probabilidad de error $${short(p)}\\cdot ${short(1 - q)}+${short(q)}\\cdot ${short(1 - p)}=${comma(total, 4)}$, lo que da $C=1-h(${comma(total, 4)})=${comma(right, 3)}$ bits.`,
          `Two cascaded BSCs act as one BSC with flip probability $${p}\\cdot ${1 - q}+${q}\\cdot ${1 - p}=${total.toFixed(4)}$, giving $C=1-h(${total.toFixed(4)})=${right.toFixed(3)}$ bits.`,
        ),
      })
    },
  },
  {
    id: 'symmetric-capacity',
    topic: 'channel',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const row = rng.pick([
        [0.8, 0.1, 0.1],
        [0.7, 0.2, 0.1],
        [0.6, 0.2, 0.2],
        [0.5, 0.4, 0.1],
      ] satisfies [number[], ...number[][]])
      const H = entropy(row)
      const right = Math.log2(3) - H
      return choose(rng, locale, {
        statement: `La primera fila de la matriz de un canal ternario simétrico es $(${row.map(short).join(';\\ ')})$. ¿Cuál es su capacidad, en bits por uso?`,
        right: m(comma(right, 3)),
        wrong: [H, 2 - H, right / Math.log2(3), Math.log2(3)].map((v) =>
          m(comma(v, 3)),
        ),
        why: t(
          `Una entrada uniforme hace uniforme la salida, así que $C=\\log_2 3-H(\\text{fila})=1{,}585-${comma(H, 3)}=${comma(right, 3)}$.`,
          `A uniform input makes the output uniform, so $C=\\log_2 3-H(\\text{row})=1.585-${H.toFixed(3)}=${right.toFixed(3)}$.`,
        ),
      })
    },
  },
]

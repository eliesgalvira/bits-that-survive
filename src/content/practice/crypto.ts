/** Modular arithmetic, RSA, Diffie-Hellman and perfect secrecy. */
import {
  gcd,
  mod,
  modInverse,
  modPow,
  multiplicativeOrder,
  phi,
} from '@/domain/modular.ts'
import {
  choose,
  fact,
  judge,
  m,
  type Template,
} from '@/content/practice/kit.ts'
import { translator } from '@/lib/locale-context.ts'

const PRIMES = [
  [11, 17],
  [13, 19],
  [7, 23],
  [11, 23],
  [13, 17],
  [17, 19],
] satisfies [[number, number], ...[number, number][]]

export const crypto: readonly Template[] = [
  {
    id: 'rsa-exponent',
    topic: 'crypto',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [p, q] = rng.pick(PRIMES)
      const e = rng.pick([3, 5, 7, 9, 11, 13, 15])
      const order = (p - 1) * (q - 1)
      const g = gcd(e, order)
      return judge(
        `En un sistema RSA con $N=${p}\\cdot ${q}$, el exponente público $e=${e}$ es válido.`,
        g === 1,
        t(
          `$\\varphi(N)=${p - 1}\\cdot ${q - 1}=${order}$ y $\\operatorname{mcd}(${e},${order})=${g}$. ${g === 1 ? 'Existe exponente privado.' : 'Al compartir un factor común no existe exponente privado.'}`,
          `$\\varphi(N)=${p - 1}\\cdot ${q - 1}=${order}$ and $\\gcd(${e},${order})=${g}$. ${g === 1 ? 'The private exponent exists.' : 'With a common factor there is no private exponent.'}`,
        ),
      )
    },
  },
  {
    id: 'inverse-exists',
    topic: 'crypto',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const n = rng.pick([15, 21, 26, 35, 39, 44, 55])
      const a = rng.int(4, n - 2)
      const g = gcd(a, n)
      return judge(
        `El número ${a} tiene inverso módulo ${n}.`,
        g === 1,
        t(
          `$\\operatorname{mcd}(${a},${n})=${g}$${g === 1 ? `, así que existe inverso (${modInverse(a, n) ?? ''})` : ', y solo existe inverso cuando el mcd es 1'}.`,
          `$\\gcd(${a},${n})=${g}$${g === 1 ? `, so the inverse exists (${modInverse(a, n) ?? ''})` : ', and an inverse exists only when the gcd is 1'}.`,
        ),
      )
    },
  },
  {
    id: 'primitive-roots',
    topic: 'crypto',
    kind: 'truth',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick([11, 13, 17, 19, 23, 29, 31, 37])
      const count = phi(p - 1)
      const truth = rng.chance(0.5)
      return judge(
        `El primo $p=${p}$ tiene exactamente ${truth ? count : p - 1} raíces primitivas.`,
        truth,
        t(
          `Hay $\\varphi(p-1)=\\varphi(${p - 1})=${count}$. En cambio $\\varphi(p)=${p - 1}$ cuenta todos los elementos invertibles.`,
          `There are $\\varphi(p-1)=\\varphi(${p - 1})=${count}$. $\\varphi(p)=${p - 1}$ counts all the invertible elements.`,
        ),
      )
    },
  },
  fact(
    'order-divides',
    'crypto',
    'Si $p$ es primo, el orden de cualquier elemento no nulo módulo $p$ divide a $p-1$.',
    true,
    [
      'Por el teorema de Fermat, $a^{p-1}=1$, de modo que las potencias de $a$ completan un número entero de ciclos en $p-1$ pasos.',
      'By Fermat, $a^{p-1}=1$, so the powers of $a$ complete a whole number of cycles in $p-1$ steps.',
    ],
  ),
  fact(
    'key-reuse',
    'crypto',
    'El cifrado de Vernam conserva el secreto perfecto si la misma clave se usa para dos mensajes.',
    false,
    [
      'Restar ambos criptogramas cancela la clave y deja al descubierto la diferencia entre los mensajes. Cada clave debe usarse una sola vez.',
      'Subtracting the two cryptograms cancels the key and leaves the difference of the messages. The key must be used once.',
    ],
  ),
  fact(
    'secrecy',
    'crypto',
    'Un sistema con secreto perfecto cumple $H(M\\mid C)=H(M)$.',
    true,
    [
      'Observar el criptograma no altera la incertidumbre sobre el mensaje, así que $I(M;C)=0$.',
      'Seeing the cryptogram does not change the uncertainty about the message, so $I(M;C)=0$.',
    ],
  ),
  fact(
    'signature-key',
    'crypto',
    'Para firmar un mensaje con RSA, el emisor usa la clave pública del receptor.',
    false,
    [
      'Quien firma usa su propia clave privada, que nadie más conoce. Cualquiera puede verificar la firma con la clave pública correspondiente.',
      'The signer uses their own private key, which nobody else has. Anyone can check the result with the matching public key.',
    ],
  ),
  fact(
    'exponents',
    'crypto',
    'En Diffie-Hellman con módulo primo $p$, los exponentes pueden reducirse módulo $p$ sin cambiar el resultado.',
    false,
    [
      'Los exponentes se reducen módulo $p-1$, porque $a^{p-1}=1$.',
      'Exponents are reduced modulo $p-1$, because $a^{p-1}=1$.',
    ],
  ),
  {
    id: 'private-exponent',
    topic: 'crypto',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const [p, q] = rng.pick(PRIMES)
      const order = (p - 1) * (q - 1)
      const e = rng.pick([7, 11, 13, 17, 19, 23, 29])
      const good = gcd(e, order) === 1 ? e : nextUnit(e, order)
      const d = modInverse(good, order) ?? 0
      const modN = modInverse(good, p * q)
      const overN = modN ?? d + 4
      return choose(rng, locale, {
        statement: `En un sistema RSA con $p=${p}$, $q=${q}$ y exponente público $e=${good}$, ¿cuál es el exponente privado $d$, con $0<d<\\varphi(N)$?`,
        right: m(String(d)),
        wrong: [overN, order - d, d + 2, mod(d + 10, order)].map((v) =>
          m(String(v)),
        ),
        why: t(
          `$\\varphi(N)=${order}$, y $${good}\\cdot ${d}=${good * d}=${(good * d - 1) / order}\\cdot ${order}+1$.${modN === null || modN === d ? '' : ` El inverso módulo $N$ es ${modN}, un número distinto.`}`,
          `$\\varphi(N)=${order}$, and $${good}\\cdot ${d}=${good * d}=${(good * d - 1) / order}\\cdot ${order}+1$.${modN === null || modN === d ? '' : ` The inverse modulo $N$ is ${modN}, a different number.`}`,
        ),
      })
    },
  },
  {
    id: 'big-power',
    topic: 'crypto',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick([17, 19, 23, 29, 31])
      const a = rng.int(2, 9)
      const exponent = (p - 1) * rng.int(20, 80) + rng.int(3, 9)
      const left = exponent % (p - 1)
      const right = modPow(a, exponent, p)
      return choose(rng, locale, {
        statement: `¿Cuánto vale $${a}^{${exponent}}\\bmod ${p}$?`,
        right: m(String(right)),
        wrong: [
          modPow(a, exponent % p, p),
          modPow(a, left + 1, p),
          modPow(a, left - 1, p),
          mod(right + 1, p),
          mod(right + 3, p),
        ].map((v) => m(String(v))),
        why: t(
          `Como ${p} es primo, reduce el exponente módulo ${p - 1}. Dividir ${exponent} entre ${p - 1} deja resto ${left}, así que $${a}^{${left}}\\bmod ${p}=${right}$.`,
          `Because ${p} is prime, reduce the exponent modulo ${p - 1}. Dividing ${exponent} by ${p - 1} leaves remainder ${left}, giving $${a}^{${left}}\\bmod ${p}=${right}$.`,
        ),
      })
    },
  },
  {
    id: 'order',
    topic: 'crypto',
    kind: 'choice',
    make: (rng, locale = 'es') => {
      const t = translator(locale)
      const p = rng.pick([13, 17, 19, 23, 29, 31])
      const a = rng.int(2, p - 2)
      const order = multiplicativeOrder(a, p) ?? p - 1
      return choose(rng, locale, {
        statement: `¿Cuál es el orden de ${a} módulo ${p}?`,
        right: m(String(order)),
        wrong: [
          order === p - 1 ? (p - 1) / 2 : p - 1,
          order * 2,
          p,
          (p - 1) / 2,
          order + 1,
        ].map((v) => m(String(v))),
        why: t(
          `El orden divide a ${p - 1}. Se cumple $${a}^{${order}}=1$ módulo ${p}, y ningún divisor menor da 1.`,
          `The order divides ${p - 1}. $${a}^{${order}}=1$ modulo ${p}, and no smaller divisor gives 1.`,
        ),
      })
    },
  },
]

function nextUnit(e: number, order: number): number {
  let at = e
  while (gcd(at, order) !== 1) at += 2
  return at
}

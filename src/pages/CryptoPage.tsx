import { useMemo } from 'react'
import { ExamStepper } from '@/components/ExamStepper.tsx'
import { CrtGrid } from '@/components/figures/CrtGrid.tsx'
import { EuclidKey } from '@/components/figures/EuclidKey.tsx'
import { OrderClock } from '@/components/figures/OrderClock.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { rsaExam } from '@/content/rsa-exam.tsx'
import { useLocale } from '@/lib/locale-context.ts'

export function CryptoPage() {
  const { locale, t } = useLocale()
  const toc = useMemo(
    (): readonly TocEntry[] => [
      {
        id: 'order',
        title: locale === 'es' ? 'El reloj de potencias' : 'The power clock',
      },
      {
        id: 'crt',
        title: locale === 'es' ? 'Dos restos a la vez' : 'Two remainders',
      },
      {
        id: 'euclid',
        title: locale === 'es' ? 'Un inverso para RSA' : 'An inverse for RSA',
      },
      {
        id: 'exam',
        title:
          locale === 'es' ? 'Control 10-04-2026, P4' : 'Control 10-04-2026, Q4',
      },
    ],
    [locale],
  )
  const problem = useMemo(() => rsaExam(locale), [locale])

  return (
    <LessonLayout entries={toc}>
      <LessonHeader
        title={t('Aritmética modular para RSA', 'Modular arithmetic for RSA')}
      >
        <MathText
          text={t(
            'Descifrar un criptograma RSA exige calcular una potencia modular grande como $108^{511} \\bmod 10403$. Como las potencias modulares se repiten en ciclos cortos, puedes reducir el exponente antes de multiplicar.',
            'Decrypting an RSA ciphertext means computing a large modular power such as $108^{511} \\bmod 10403$. Because modular powers repeat in short cycles, you can shrink the exponent before multiplying.',
          )}
        />
      </LessonHeader>

      <Section id="order" title={t('El reloj de potencias', 'The power clock')}>
        <P>
          <MathText
            text={t(
              'Coloca los 16 restos no nulos módulo 17 alrededor de un reloj siguiendo las potencias de 3, de modo que cada salto horario multiplica por 3. Al elegir cualquier base $a = 3^k \\bmod 17$, cada potencia avanza $k$ marcas y dibuja un polígono cerrado que vuelve al 1.',
              'Place the 16 nonzero remainders modulo 17 around a clock in order of powers of 3, so each clockwise tick multiplies by 3. Choosing any base $a = 3^k \\bmod 17$ advances by $k$ ticks per power and traces a closed polygon back to 1.',
            )}
          />
        </P>
        <OrderClock />
        <P>
          <MathText
            text={t(
              'Una base que recorre las 16 posiciones es una raíz primitiva, lo que ocurre siempre que su paso $k$ es primo con 16. Módulo 17 hay $\\varphi(16)=8$ raíces primitivas. En Diffie-Hellman, usar un generador garantiza que sus potencias cubran todo el grupo.',
              'A base that visits all 16 positions is a primitive root, which happens whenever its step $k$ is coprime to 16. Modulo 17 there are $\\varphi(16)=8$ primitive roots. In Diffie-Hellman, using a generator ensures its powers span the entire group.',
            )}
          />
        </P>
      </Section>

      <Section
        id="crt"
        title={t('Dos restos a la vez', 'Two remainders at once')}
      >
        <P>
          <MathText
            text={t(
              'Un módulo RSA $n=pq$ es producto de dos primos. Para ver cómo se combinan dos módulos, coloca los enteros del $0$ al $14$ en una cuadrícula $3\\times 5$ según su resto módulo 3 (fila) y módulo 5 (columna). Cada paso baja una fila y avanza una columna a la derecha, volviendo al principio al llegar al borde.',
              'An RSA modulus $n=pq$ is the product of two primes. To see how two moduli combine, place the integers $0$ through $14$ on a $3\\times 5$ grid by their remainders modulo 3 (row) and modulo 5 (column). Each increment steps one row down and one column right, wrapping at the edges.',
            )}
          />
        </P>
        <CrtGrid />
        <P>
          <MathText
            text={t(
              'Dos enteros caen en la misma casilla solo si su diferencia es divisible a la vez por 3 y por 5, es decir, al menos 15. Cada par de restos identifica así un único número entre 0 y 14. Esta biyección es el teorema chino del resto para $15 = 3 \\times 5$.',
              'Two integers land in the same cell only when their difference is divisible by both 3 and 5, so at least 15. Each pair of remainders therefore uniquely identifies one number from 0 to 14. This bijection is the Chinese remainder theorem for $15 = 3 \\times 5$.',
            )}
          />
        </P>
      </Section>

      <Section
        id="euclid"
        title={t('Un inverso para RSA', 'An inverse for RSA')}
      >
        <P>
          <MathText
            text={t(
              'RSA cifra un mensaje como $m^e \\bmod n$ y lo descifra elevando a $d$, lo que da $m^{ed} \\bmod n$. Como las potencias módulo $p$ y $q$ se repiten cada $p-1$ y $q-1$ pasos, toda base invertible vuelve a 1 al cabo de $\\varphi(n)=(p-1)(q-1)$ pasos. El descifrado recupera $m$ siempre que $ed \\equiv 1 \\pmod{\\varphi(n)}$.',
              'RSA encrypts a message as $m^e \\bmod n$ and decrypts by raising to $d$, producing $m^{ed} \\bmod n$. Because powers modulo $p$ and $q$ repeat every $p-1$ and $q-1$ steps, every invertible base returns to 1 after $\\varphi(n)=(p-1)(q-1)$ steps. Decryption recovers $m$ whenever $ed \\equiv 1 \\pmod{\\varphi(n)}$.',
            )}
          />
        </P>
        <P>
          <MathText
            text={t(
              'El algoritmo de Euclides extendido halla $d$ expresando cada resto como un múltiplo de $e$ módulo $\\varphi(n)$. Si el último resto no nulo es 1, su coeficiente es el exponente privado $d$. Prueba $e=11$ en el primer ejemplo para comprobar por qué $e$ debe ser coprimo con $\\varphi(n)$.',
              'The extended Euclidean algorithm finds $d$ by tracking each remainder as a multiple of $e$ modulo $\\varphi(n)$. If the last nonzero remainder is 1, its coefficient is the private exponent $d$. Try $e=11$ on the first preset to see why $e$ must be coprime to $\\varphi(n)$.',
            )}
          />
        </P>
        <EuclidKey />
      </Section>
      <Section
        id="exam"
        title={t(
          'Control 10-04-2026, pregunta 4',
          'Control 10-04-2026, question 4',
        )}
      >
        <ExamStepper problem={problem} />
      </Section>
    </LessonLayout>
  )
}

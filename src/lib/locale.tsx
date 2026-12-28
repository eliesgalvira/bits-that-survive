import { useEffect, type ReactNode } from 'react'
import {
  Link,
  NavLink,
  Navigate,
  useLocation,
  type LinkProps,
  type NavLinkProps,
} from 'react-router-dom'
import {
  LocaleContext,
  localizedPath,
  useLocale,
} from '@/lib/locale-context.ts'

export function LocaleProvider({ children }: { readonly children: ReactNode }) {
  const location = useLocation()
  const lang = new URLSearchParams(location.search).get('lang')
  const locale = lang === 'en' ? 'en' : 'es'

  useEffect(() => {
    document.documentElement.lang = locale
    const meta = document.querySelector('meta[name="description"]')
    if (meta !== null) {
      meta.setAttribute(
        'content',
        locale === 'es'
          ? 'Figuras interactivas para transmisión de datos: entropía, secreto y RSA, Huffman y Lempel-Ziv, capacidad de canal, códigos de Hamming, cíclicos y convolucionales, con exámenes de práctica.'
          : 'Interactive figures for data transmission: entropy, secrecy and RSA, Huffman and Lempel-Ziv, channel capacity, Hamming, cyclic and convolutional codes, with exam practice.',
      )
    }
  }, [locale])

  return (
    <LocaleContext value={locale}>
      {lang !== null && lang !== 'en' ? (
        <Navigate replace to={localizedPath(location, locale)} />
      ) : (
        children
      )}
    </LocaleContext>
  )
}

export function LocalizedLink({ to, ...props }: LinkProps) {
  const { locale } = useLocale()
  return <Link {...props} to={localizedPath(to, locale)} />
}

export function LocalizedNavLink({ to, ...props }: NavLinkProps) {
  const { locale } = useLocale()
  return <NavLink {...props} to={localizedPath(to, locale)} />
}

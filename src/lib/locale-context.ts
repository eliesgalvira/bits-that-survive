import { createContext, useContext } from 'react'
import { createPath, parsePath, type To } from 'react-router-dom'

export type Locale = 'es' | 'en'
export const LocaleContext = createContext<Locale>('es')

export function translator(locale: Locale) {
  return (es: string, en: string) => (locale === 'es' ? es : en)
}

export function useLocale() {
  const locale = useContext(LocaleContext)
  return { locale, t: translator(locale) }
}

export function localizedPath(to: To, locale: Locale): string {
  const { pathname, search, hash } = typeof to === 'string' ? parsePath(to) : to
  const params = new URLSearchParams(search)
  if (locale === 'en') params.set('lang', locale)
  else params.delete('lang')
  return createPath({
    pathname: pathname ?? '',
    search: params.toString(),
    hash: hash ?? '',
  })
}

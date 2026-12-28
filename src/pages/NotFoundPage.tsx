import { useLocale } from '@/lib/locale-context.ts'
import { LocalizedLink as Link } from '@/lib/locale.tsx'

export function NotFoundPage() {
  const { t } = useLocale()
  return (
    <div className="mx-auto max-w-[76rem] px-4 pt-16 sm:px-6">
      <h1 className="text-[2rem]">
        {t('Aquí no hay ninguna página', 'No page here')}
      </h1>
      <p className="mt-3">
        <Link to="/" className="prose-link">
          {t('Volver al inicio', 'Back to the start')}
        </Link>
      </p>
    </div>
  )
}

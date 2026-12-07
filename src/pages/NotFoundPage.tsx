import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[76rem] px-4 pt-16 sm:px-6">
      <h1 className="text-[2rem]">No page here</h1>
      <p className="mt-3">
        <Link to="/" className="prose-link">
          Back to the start
        </Link>
      </p>
    </div>
  )
}

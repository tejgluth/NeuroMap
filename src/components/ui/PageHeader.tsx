import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

/** The top of every inner page: optional way back, title, one paragraph of context. */
export default function PageHeader({
  title,
  back,
  children,
}: React.PropsWithChildren<{ title: string; back?: { to: string; label: string } }>) {
  return (
    <header className="max-w-2xl">
      {back && <BackLink {...back} />}
      <h1 className="text-2xl sm:text-3xl">{title}</h1>
      {children && <div className="mt-4 text-lg">{children}</div>}
    </header>
  )
}

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="mb-6 inline-flex items-center gap-2 no-underline hover:underline">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {label}
    </Link>
  )
}

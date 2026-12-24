import { cn } from '../../lib/cn'

/** Label, control, then hint and error, always in that order and spacing. */
export default function Field({
  label,
  optional,
  hint,
  error,
  className,
  children,
}: React.PropsWithChildren<{
  label: string
  optional?: boolean
  hint?: React.ReactNode
  error?: string
  className?: string
}>) {
  return (
    <div className={className}>
      <label className="block">
        <span className="mb-2 block font-semibold text-ink-900">
          {label}
          {optional && <span className="font-normal text-ink-600"> (optional)</span>}
        </span>
        {children}
      </label>
      {hint && <p className="mt-2 text-sm text-ink-600">{hint}</p>}
      <FieldError className="mt-2">{error}</FieldError>
    </div>
  )
}

export function FieldError({ className, children }: { className?: string; children?: string }) {
  if (!children) return null
  return <p className={cn('text-sm font-semibold text-red-700', className)}>{children}</p>
}

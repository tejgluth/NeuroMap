import { cn } from '../../lib/cn'

export default function Notice({
  tone,
  className,
  children,
}: React.PropsWithChildren<{ tone: 'success' | 'error'; className?: string }>) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'space-y-2 rounded-md p-4',
        tone === 'error' ? 'bg-red-50 text-red-800' : 'bg-brand-100 text-ink-900',
        className,
      )}
    >
      {children}
    </div>
  )
}

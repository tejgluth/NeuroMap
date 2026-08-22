import { cn } from '../../lib/cn'

/** A radio or checkbox shown as a selectable button. */
export default function Choice({
  className,
  children,
  ...input
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { type: 'radio' | 'checkbox' }) {
  return (
    <label
      className={cn(
        'relative inline-flex h-11 cursor-pointer select-none items-center justify-center rounded-md border px-4 font-semibold transition-colors focus-within:ring-2 focus-within:ring-brand-600 focus-within:ring-offset-2 motion-reduce:transition-none',
        input.checked
          ? 'border-brand-700 bg-brand-700 text-white'
          : 'border-ink-400 bg-white text-ink-900 hover:border-ink-900',
        className,
      )}
    >
      <input {...input} className="sr-only" />
      {children}
    </label>
  )
}

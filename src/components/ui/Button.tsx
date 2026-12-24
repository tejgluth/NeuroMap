import { Link, type LinkProps } from 'react-router-dom'

import { cn } from '../../lib/cn'

type Variant = 'primary' | 'outline' | 'danger'
type Size = 'sm' | 'md'

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border font-semibold no-underline transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50'

const variantStyles: Record<Variant, string> = {
  primary: 'border-brand-700 bg-brand-700 text-white hover:border-brand-800 hover:bg-brand-800',
  outline: 'border-ink-400 bg-white text-ink-900 hover:border-ink-900',
  danger: 'border-red-700 bg-red-700 text-white hover:border-red-800 hover:bg-red-800',
}

const sizeStyles: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-base',
}

type ButtonStyle = { variant?: Variant; size?: Size }

function buttonClassName({ variant = 'primary', size = 'md', className }: ButtonStyle & { className?: string }) {
  return cn(base, variantStyles[variant], sizeStyles[size], className)
}

export function ButtonLink({ variant, size, className, ...props }: LinkProps & ButtonStyle) {
  return <Link {...props} className={buttonClassName({ variant, size, className })} />
}

export function Button({
  variant,
  size,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle) {
  return <button {...props} className={buttonClassName({ variant, size, className })} />
}

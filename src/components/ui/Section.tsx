import { useId } from 'react'

import Container from './Container'
import { cn } from '../../lib/cn'

/** A full-width page band with one heading. Vertical rhythm for the whole site lives here. */
export default function Section({
  title,
  description,
  tinted,
  children,
}: React.PropsWithChildren<{ title: string; description?: string; tinted?: boolean }>) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn('py-16 lg:py-24', tinted && 'bg-mist-50')}>
      <Container>
        <div className="max-w-2xl">
          <h2 id={id} className="text-2xl">{title}</h2>
          {description && <p className="mt-4 text-lg">{description}</p>}
        </div>
        <div className="mt-8 lg:mt-12">{children}</div>
      </Container>
    </section>
  )
}

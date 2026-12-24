import Container from './Container'

/** Single-column page for sign-in and other short account forms. */
export default function NarrowPage({
  title,
  intro,
  footer,
  children,
}: React.PropsWithChildren<{ title: string; intro?: React.ReactNode; footer?: React.ReactNode }>) {
  return (
    <Container className="py-12 lg:py-16">
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl">{title}</h1>
        {intro && <div className="mt-4 space-y-4">{intro}</div>}
        {children && <div className="mt-8">{children}</div>}
        {footer && <div className="mt-8 border-t border-ink-100 pt-6">{footer}</div>}
      </div>
    </Container>
  )
}

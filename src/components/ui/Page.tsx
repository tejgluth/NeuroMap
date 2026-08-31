import Container from './Container'

/** Standard wrapper for inner pages, so every page starts and ends at the same height. */
export default function Page({ children }: React.PropsWithChildren) {
  return <Container className="py-12 lg:py-16">{children}</Container>
}

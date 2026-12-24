export default function LegalSection({ title, children }: React.PropsWithChildren<{ title: string }>) {
  return (
    <section>
      <h2 className="text-xl">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  )
}

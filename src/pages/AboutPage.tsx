import { Link } from 'react-router-dom'

import { ButtonLink } from '../components/ui/Button'
import Page from '../components/ui/Page'
import PageHeader from '../components/ui/PageHeader'

const TEAM = [
  { name: 'Nolan Ameriks', role: 'CEO' },
  { name: 'Tejas Gluth', role: 'CTO' },
  { name: 'Nathan Hong', role: 'CFO' },
  { name: 'Amaan Khan', role: 'CMO' },
  { name: 'Kent Isakari', role: 'Secretary' },
]

/** Heading in the left columns, content in the right, on one shared grid line. */
function Row({ title, children }: React.PropsWithChildren<{ title: string }>) {
  return (
    <section className="grid gap-4 border-t border-ink-100 py-12 lg:grid-cols-12 lg:gap-8">
      <h2 className="text-xl lg:col-span-4">{title}</h2>
      <div className="max-w-2xl space-y-4 lg:col-span-8">{children}</div>
    </section>
  )
}

export default function AboutPage() {
  return (
    <Page>
      <PageHeader title="About NeuroMaps">
        <p>
          We help families of autistic kids find out what a place is really like before they leave home. NeuroMaps is a
          Social Innovation project by students at The Bishop's School.
        </p>
      </PageHeader>

      <div className="mt-12">
        <Row title="Why we started">
          <p>
            Our team grew up alongside cousins with autism. In interviews and conversations, parents kept telling us the
            same thing: they need honest, specific information about noise, crowds, lighting and staff. A star rating or
            a certification doesn't give them that.
          </p>
        </Row>

        <Row title="How it works">
          <p>
            Parents search the map, read reviews by other families, and filter by overall rating, quietness and space.
            We started in San Diego and now cover places across the United States.
          </p>
          <p>
            Each review scores nine sensory factors and describes the visit: which time of day was calmer, what the
            triggers were, and what helped.
          </p>
        </Row>

        <Row title="What we ask of reviews">
          <dl className="space-y-4">
            <div>
              <dt className="font-semibold text-ink-900">Be specific</dt>
              <dd>“Autism-friendly” means different things to different families, so we rate nine things separately.</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink-900">Be honest</dt>
              <dd>We ask what was hard as well as what went well. That is what helps the next family plan.</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink-900">Be practical</dt>
              <dd>Best times to visit, common triggers and what helped. We don't certify places or publish marketing copy.</dd>
            </div>
          </dl>
        </Row>

        <Row title="Our team">
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {TEAM.map(({ name, role }) => (
              <li key={name} className="flex justify-between gap-4 border-b border-ink-100 py-3">
                <span className="font-semibold text-ink-900">{name}</span>
                <span>{role}</span>
              </li>
            ))}
          </ul>
        </Row>

        <Row title="Get involved">
          <p>
            The most useful thing you can do is review a place you know. If you have a question or something to report,{' '}
            <Link to="/contact">contact us</Link>.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <ButtonLink to="/add-review">Add a review</ButtonLink>
            <ButtonLink to="/map" variant="outline">Search the map</ButtonLink>
          </div>
        </Row>
      </div>
    </Page>
  )
}

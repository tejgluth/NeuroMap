import { ButtonLink } from '../components/ui/Button'
import NarrowPage from '../components/ui/NarrowPage'

export default function NotFoundPage() {
  return (
    <NarrowPage title="Page not found" intro={<p>The link may be old or mistyped. You can search for a place on the map.</p>}>
      <div className="flex flex-wrap gap-4">
        <ButtonLink to="/map">Go to the map</ButtonLink>
        <ButtonLink to="/" variant="outline">Go to the homepage</ButtonLink>
      </div>
    </NarrowPage>
  )
}

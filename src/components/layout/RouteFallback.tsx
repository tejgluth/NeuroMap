import Spinner from '../ui/Spinner'

export default function RouteFallback() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
      <Spinner />
      <p>Loading NeuroMaps…</p>
    </div>
  )
}

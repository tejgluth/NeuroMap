import { useEffect, useMemo, useState } from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

import Seo from '../components/seo/Seo'
import NarrowPage from '../components/ui/NarrowPage'
import { Button, ButtonLink } from '../components/ui/Button'
import { hasRetriedCurrentUrl, markCurrentUrlRetried } from '../lib/assetRecovery'

function getErrorMessage(error: unknown) {
  if (isRouteErrorResponse(error)) {
    return `${error.status} ${error.statusText}`.trim()
  }

  if (error instanceof Error) {
    return error.message
  }

  if (typeof error === 'string') {
    return error
  }

  return ''
}

function isAssetLoadError(error: unknown) {
  const message = getErrorMessage(error).toLowerCase()

  return [
    'valid javascript mime type',
    'dynamically imported module',
    'importing a module script failed',
    'failed to fetch dynamically imported module',
    'chunkloaderror',
  ].some((needle) => message.includes(needle))
}

export default function ErrorPage() {
  const error = useRouteError()
  const message = getErrorMessage(error)
  const isMissingAsset = useMemo(() => isAssetLoadError(error), [error])
  const [isRecovering] = useState(() => isMissingAsset && !hasRetriedCurrentUrl())

  useEffect(() => {
    if (!isRecovering) {
      return
    }

    markCurrentUrlRetried()

    const reloadTimer = window.setTimeout(() => {
      window.location.reload()
    }, 750)

    return () => window.clearTimeout(reloadTimer)
  }, [isRecovering])

  const title = isRecovering
    ? 'Refreshing NeuroMaps'
    : isMissingAsset
      ? 'NeuroMaps needs a fresh reload'
      : 'Something went wrong'

  const description = isRecovering
    ? 'A newer version of the site is available. We are reloading it now.'
    : isMissingAsset
      ? 'Your browser tried to load an older site file that is no longer available. Reloading will fetch the current version.'
      : 'The page could not load correctly. You can reload the page or return to the map.'

  return (
    <main>
      <Seo title={title} noindex />
      <NarrowPage
        title={title}
        intro={
          <>
            <p>{description}</p>
            {!isRecovering && message ? (
              <p className="text-sm text-ink-600">
                Error reference: {isMissingAsset ? 'stale site asset' : 'route load failure'}
              </p>
            ) : null}
          </>
        }
      >
        <div className="flex flex-wrap gap-4">
          <Button type="button" onClick={() => window.location.reload()}>Reload page</Button>
          <ButtonLink to="/map" variant="outline">Go to the map</ButtonLink>
        </div>
      </NarrowPage>
    </main>
  )
}

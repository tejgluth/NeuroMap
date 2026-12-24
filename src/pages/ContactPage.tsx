import { useState } from 'react'

import { Button } from '../components/ui/Button'
import Field from '../components/ui/Field'
import Notice from '../components/ui/Notice'
import Page from '../components/ui/Page'
import PageHeader from '../components/ui/PageHeader'
import { controlClass, textareaClass } from '../components/ui/controlClass'
import { sendSiteMessage } from '../lib/siteMessages'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setStatus('sending')
    setError('')
    try {
      await sendSiteMessage({ kind: 'contact', ...form })
      setStatus('sent')
      setForm({ name: '', email: '', subject: '', message: '', website: '' })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send your message.')
      setStatus('error')
    }
  }

  return (
    <Page>
      <PageHeader title="Contact us">
        <p>Ask a question or report a problem, and we’ll write back.</p>
      </PageHeader>

      <div className="mt-8 max-w-2xl">
        {status === 'sent' && <Notice tone="success" className="mb-8">Message sent. Thank you for writing to us.</Notice>}
        {status === 'error' && <Notice tone="error" className="mb-8">{error}</Notice>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Name" optional>
              <input
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))}
                className={controlClass}
              />
            </Field>
            <Field label="Email">
              <input
                type="email" required autoComplete="email"
                value={form.email}
                onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))}
                className={controlClass}
              />
            </Field>
          </div>
          <Field label="Subject">
            <input
              required maxLength={160}
              value={form.subject}
              onChange={(e) => setForm((v) => ({ ...v, subject: e.target.value }))}
              className={controlClass}
            />
          </Field>
          <Field label="Message">
            <textarea
              required
              minLength={10}
              maxLength={6000}
              rows={7}
              value={form.message}
              onChange={(e) => setForm((v) => ({ ...v, message: e.target.value }))}
              className={textareaClass}
            />
          </Field>
          <label className="sr-only">
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => setForm((v) => ({ ...v, website: e.target.value }))}
            />
          </label>
          <Button type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </Button>
        </form>
      </div>
    </Page>
  )
}

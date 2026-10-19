import { useState } from 'react'

import { Button } from '../components/ui/Button'
import Field from '../components/ui/Field'
import Notice from '../components/ui/Notice'
import Page from '../components/ui/Page'
import PageHeader from '../components/ui/PageHeader'
import { controlClass, textareaClass } from '../components/ui/controlClass'
import { sendSiteMessage } from '../lib/siteMessages'

export default function FeedbackPage() {
  const [form, setForm] = useState({ feedbackType: 'Feature request', subject: '', message: '', email: '', website: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setStatus('sending')
    setError('')
    try {
      await sendSiteMessage({ kind: 'feedback', ...form })
      setStatus('sent')
      setForm({ feedbackType: 'Feature request', subject: '', message: '', email: '', website: '' })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send your feedback.')
      setStatus('error')
    }
  }

  return (
    <Page>
      <PageHeader title="Give feedback">
        <p>Tell us what is broken, missing or could work better on this site.</p>
      </PageHeader>

      <div className="mt-8 max-w-2xl">
        {status === 'sent' && <Notice tone="success" className="mb-8">Feedback sent. Thank you.</Notice>}
        {status === 'error' && <Notice tone="error" className="mb-8">{error}</Notice>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Field label="Type of feedback">
            <select
              value={form.feedbackType}
              onChange={(e) => setForm((v) => ({ ...v, feedbackType: e.target.value }))}
              className={controlClass}
            >
              <option>Feature request</option>
              <option>Suggested change</option>
              <option>Bug report</option>
              <option>Accessibility issue</option>
              <option>Place data correction</option>
              <option>Other</option>
            </select>
          </Field>
          <Field label="Short summary">
            <input
              required maxLength={160}
              value={form.subject}
              onChange={(e) => setForm((v) => ({ ...v, subject: e.target.value }))}
              className={controlClass}
            />
          </Field>
          <Field label="Details">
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
          <Field label="Email" optional hint="Only if you want a reply.">
            <input
              type="email" autoComplete="email"
              value={form.email}
              onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))}
              className={controlClass}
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
            {status === 'sending' ? 'Sending…' : 'Send feedback'}
          </Button>
        </form>
      </div>
    </Page>
  )
}

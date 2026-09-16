/** Shared look for every input, select and textarea. */
export const controlClass =
  'block h-11 w-full rounded-md border border-ink-400 bg-white px-3 text-base text-ink-900 placeholder:text-ink-600 focus:border-brand-600 focus:ring-1 focus:ring-brand-600 [&[readonly]]:bg-mist-50 disabled:bg-mist-50 disabled:text-ink-600'

export const textareaClass = `${controlClass} h-auto min-h-40 resize-y py-2`

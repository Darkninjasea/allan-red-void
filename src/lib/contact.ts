import { site } from '@/data/site'

export interface Letter { name: string; email: string; message: string }
export type Errors = Partial<Record<keyof Letter, string>>

/**
 * A form endpoint that accepts JSON (Formspree, Web3Forms, or your own function).
 * With no endpoint the form prepares an email instead. It never pretends to have sent something.
 */
export const endpoint: string | undefined = import.meta.env.VITE_CONTACT_ENDPOINT || undefined
/** Web3Forms asks for its public form key. This is an identifier, not a secret. */
const formKey: string | undefined = import.meta.env.VITE_CONTACT_FORM_KEY || undefined

export function check(l: Letter): Errors {
  const e: Errors = {}
  if (!l.name.trim()) e.name = 'Enter your name so I know who is writing.'
  if (!l.email.trim()) e.email = 'Enter your email so I can reply.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(l.email.trim())) e.email = 'Check the email address. It should look like name@example.com.'
  if (l.message.trim().length < 10) e.message = 'Write at least a sentence, so I can give you a proper answer.'
  return e
}

export async function send(l: Letter) {
  const res = await fetch(endpoint!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...l, subject: `Message from ${l.name} via your portfolio`, ...(formKey && { access_key: formKey }) }),
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`Form service answered ${res.status}`)
}

export const asText = (l: Letter) => `${l.message.trim()}\n\n${l.name.trim()}\n${l.email.trim()}`
export const asMail = (l: Letter) =>
  `mailto:${site.email}?subject=${encodeURIComponent(`Message from ${l.name.trim()}`)}&body=${encodeURIComponent(asText(l))}`

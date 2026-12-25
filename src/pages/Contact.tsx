import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CopyButton } from '@/console/Frame'
import { Decode } from '@/console/Pane'
import { colours, useStage } from '@/console/stage'
import { site } from '@/data/site'
import { asMail, asText, check, endpoint, send, type Errors, type Letter } from '@/lib/contact'
import { session } from '@/lib/env'

const DRAFT = 'void-letter'
const blank: Letter = { name: '', email: '', message: '' }
function readDraft(): Letter {
  try { return { ...blank, ...JSON.parse(session.get(DRAFT) ?? '{}') } } catch { return blank }
}

export default function Contact() {
  useStage('letter', colours.red, { x: -0.22, y: -0.17, size: 0.22, phone: { y: 0.3, size: 0.24 } })
  const [letter, setLetter] = useState(readDraft)
  const [errors, setErrors] = useState<Errors>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed' | 'prepared'>('idle')
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => { session.set(DRAFT, JSON.stringify(letter)) }, [letter])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = check(letter)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) { form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return }
    if ((new FormData(e.currentTarget).get('website') ?? '') !== '') return // filled only by bots
    if (!endpoint) { setState('prepared'); window.location.href = asMail(letter); return }
    setState('sending')
    try { await send(letter); setState('sent'); setLetter(blank) } catch { setState('failed') }
  }

  const field = (name: keyof Letter, label: string, extra: object) => {
    const Tag = name === 'message' ? 'textarea' : 'input'
    return (
      <div className="field" data-bad={Boolean(errors[name])}>
        <label htmlFor={`letter-${name}`}>{label}</label>
        <Tag id={`letter-${name}`} name={name} value={letter[name]} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `letter-${name}-error` : undefined}
          onChange={(e) => { setLetter({ ...letter, [name]: e.target.value }); if (errors[name]) setErrors({ ...errors, [name]: undefined }) }} {...extra} />
        {errors[name] && <p className="field-error" id={`letter-${name}-error`}>{errors[name]}</p>}
      </div>
    )
  }

  return (
    <main id="main" className="wrap page">
      <section className="contact">
        <div>
          <Decode text="Contact" />
          <p className="lead">Tell me about a project, a collaboration or an opportunity. If you have a question about my work, that is welcome too.</p>
          <p className="mail"><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <CopyButton text={site.email} label="Copy address" />
          {site.availability && <p>{site.availability}</p>}
        </div>
        <form ref={form} className="pane" data-seen="" noValidate onSubmit={(e) => void submit(e)} aria-label="Write to Allan">
          {field('name', 'Your name', { autoComplete: 'name', required: true, maxLength: 80 })}
          {field('email', 'Your email', { type: 'email', autoComplete: 'email', required: true, maxLength: 120, inputMode: 'email' })}
          {field('message', 'Your message', { rows: 5, required: true, maxLength: 3000 })}
          <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit" className="button" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : endpoint ? 'Send message' : 'Open in my email app'}</button>
          <div role="status" className="form-status">
            {state === 'sent' && <p>Your message was delivered. I will reply to the address you gave.</p>}
            {state === 'failed' && <p>The message was not sent. Your text is still here: try again, or <a href={asMail(letter)}>send it by email</a>.</p>}
            {state === 'prepared' && <p>Your message is ready but not sent yet: press send in your email app. If no app opened, <CopyButton text={asText(letter)} label="copy the message" /> and mail it to {site.email}.</p>}
          </div>
        </form>
      </section>
    </main>
  )
}

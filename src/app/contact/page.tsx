'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FiArrowUpRight, FiCheck, FiSend, FiX } from 'react-icons/fi'

type FormValues = { name: string; email: string; phone: string; message: string; website: string }
const emptyForm: FormValues = { name: '', email: '', phone: '', message: '', website: '' }

export default function ContactPage() {
  const [values, setValues] = useState(emptyForm)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [notificationSent, setNotificationSent] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  function closeModal() {
    setModalOpen(false)
    setStatus('idle')
  }

  useEffect(() => {
    if (!modalOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [modalOpen])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setFeedback('')
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      const result = await response.json() as { received?: boolean; notificationSent?: boolean; message?: string; error?: string }
      if (!response.ok) throw new Error(result.error ?? 'Could not save your message.')
      setValues(emptyForm)
      setStatus('sent')
      setNotificationSent(Boolean(result.notificationSent))
      setModalOpen(true)
    } catch (error) {
      setStatus('error')
      setFeedback(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <section className="contact-page page-width">
      <header className="contact-heading"><p className="eyebrow">Start with a note</p><h1>Tell me what<br /><span>you’re solving.</span></h1><p>Share a little about the challenge, the team, or the thing you’re curious about. I’ll get back to you directly.</p></header>
      <div className="contact-layout"><aside className="contact-aside"><p>For projects, collaborations, or a good technical conversation.</p><a href="mailto:mail@hakhant.com">mail@hakhant.com <FiArrowUpRight /></a><span>Yangon, Myanmar<br />Working across time zones</span></aside>
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="honeypot" aria-hidden="true"><label htmlFor="website">Leave this blank</label><input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => setValues({ ...values, website: event.target.value })} /></div>
          <label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={100} value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} placeholder="What should I call you?" /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="you@example.com" /></label>
          <label>Phone <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={30} value={values.phone} onChange={(event) => setValues({ ...values, phone: event.target.value })} placeholder="A good number to reach you" /></label>
          <label>What’s on your mind?<textarea name="message" required minLength={10} maxLength={5000} rows={6} value={values.message} onChange={(event) => setValues({ ...values, message: event.target.value })} placeholder="A little context goes a long way…" /><small>{values.message.length}/5000</small></label>
          <button type="submit" disabled={status === 'sending'}>{status === 'sent' ? <><FiCheck /> Message saved</> : status === 'sending' ? 'Saving your message…' : <>Send your note <FiSend /></>}</button>
          {feedback && <p className={`form-feedback ${status}`} role="alert">{feedback}</p>}
        </form>
      </div>
      {modalOpen && (
        <div className="contact-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) closeModal() }}>
          <div className="contact-modal" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title" aria-describedby="contact-modal-copy">
            <button ref={closeButtonRef} type="button" className="contact-modal-close" aria-label="Close message" onClick={closeModal}><FiX /></button>
            <span className="contact-modal-icon" aria-hidden="true"><FiCheck /></span>
            <p className="eyebrow">Note received</p>
            <h2 id="contact-modal-title">Thank you for<br /><span>reaching out.</span></h2>
            <p id="contact-modal-copy">
              {notificationSent
                ? 'Your note was saved and sent. I’ll be in touch soon.'
                : 'Your note was saved. Email notification isn’t configured right now, so you can also reach me directly at '}
              {!notificationSent && <a href="mailto:mail@hakhant.com">mail@hakhant.com</a>}
              {!notificationSent && '.'}
            </p>
            <div className="contact-modal-actions">
              {!notificationSent && <a className="contact-modal-mail" href="mailto:mail@hakhant.com">Email me directly <FiArrowUpRight /></a>}
              <button type="button" className="contact-modal-done" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

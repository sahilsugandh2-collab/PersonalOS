import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { gsap } from 'gsap'
import type { StyleProfile } from './types'
import './OnboardingFlow.css'

type Props = { initial: StyleProfile; onComplete: (profile: StyleProfile) => Promise<void> }
const styles = ['Minimalist', 'Classic', 'Relaxed', 'Streetwear', 'Traditional', 'Indo-western']
const skinTypes = ['Dry', 'Oily', 'Combination', 'Sensitive', 'Normal', 'Not sure']
const hairTypes = ['Straight', 'Wavy', 'Curly', 'Coily', 'Fine', 'Thick', 'Not sure']

export function OnboardingFlow({ initial, onComplete }: Props) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState(initial.name)
  const [height, setHeight] = useState(initial.height)
  const [weight, setWeight] = useState(initial.weight)
  const [skinType, setSkinType] = useState(initial.skinType)
  const [hairType, setHairType] = useState(initial.hairType)
  const [stylePreferences, setStylePreferences] = useState(initial.stylePreferences)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const stage = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !stage.current) return
    const context = gsap.context(() => {
      gsap.fromTo(stage.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.36, ease: 'power2.out', clearProps: 'transform' })
    }, stage)
    return () => context.revert()
  }, [step])

  const toggleStyle = (value: string) => setStylePreferences((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (step < 3) {
      if (step === 0 && !name.trim()) { setError('Add your name to continue.'); return }
      setError(''); setStep(step + 1); return
    }
    if (!name.trim()) { setStep(0); setError('Add your name to finish setting up your profile.'); return }
    setBusy(true); setError('')
    try {
      await onComplete({ name: name.trim(), height, weight, skinType, hairType, stylePreferences, lastReviewedMonth: new Date().toISOString().slice(0, 7) })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'We could not save your profile. Please try again.')
    } finally { setBusy(false) }
  }

  const skip = () => { setError(''); setStep(Math.min(3, step + 1)) }

  return <div className="onboarding-backdrop" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
    <form className="onboarding-card" onSubmit={submit}>
      <div className="onboarding-brand"><span className="brand-mark">p.</span><span>PERSONALOS<small>YOUR STYLE. YOUR ROUTINE.</small></span></div>
      <div className="onboarding-progress" aria-label={`Step ${step + 1} of 4`}><span style={{ width: `${((step + 1) / 4) * 100}%` }}/></div>
      <section className="onboarding-stage" ref={stage} key={step}>
        <div className="eyebrow">YOUR PERSONAL STYLE PROFILE · 0{step + 1} / 04</div>
        <h1 id="onboarding-title">{['What should we call you?', 'A few fit notes.', 'Your care preferences.', 'What feels like your style?'][step]}</h1>
        <p className="onboarding-intro">{['Let’s make your PersonalOS space feel like yours.', 'These details are optional and self-reported. No body scan or guesses.', 'Share only what you’re comfortable sharing.', 'Choose any styles you enjoy. You can change these anytime.'][step]}</p>
        {step === 0 && <label className="onboarding-field">Your name<input autoFocus autoComplete="given-name" required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="What should we call you?"/></label>}
        {step === 1 && <div className="onboarding-fields"><label className="onboarding-field">Height in cm<input type="number" min="80" max="250" value={height} onChange={(event) => setHeight(event.target.value)} placeholder="Optional"/></label><label className="onboarding-field">Weight in kg<input type="number" min="20" max="350" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="Optional"/></label></div>}
        {step === 2 && <div className="onboarding-fields"><label className="onboarding-field">Skin type<select value={skinType} onChange={(event) => setSkinType(event.target.value)}><option value="">Prefer not to say</option>{skinTypes.map((item) => <option key={item}>{item}</option>)}</select></label><label className="onboarding-field">Hair type<select value={hairType} onChange={(event) => setHairType(event.target.value)}><option value="">Prefer not to say</option>{hairTypes.map((item) => <option key={item}>{item}</option>)}</select></label></div>}
        {step === 3 && <div className="onboarding-style-options">{styles.map((item) => <button type="button" key={item} className={stylePreferences.includes(item) ? 'selected' : ''} aria-pressed={stylePreferences.includes(item)} onClick={() => toggleStyle(item)}>{item}</button>)}</div>}
        {error && <p className="onboarding-error" role="alert">{error}</p>}
      </section>
      <div className="onboarding-actions">
        {step > 0 && <button type="button" className="button button-outline" disabled={busy} onClick={() => { setError(''); setStep(step - 1) }}>Back</button>}
        {step > 0 && step < 3 && <button type="button" className="onboarding-skip" disabled={busy} onClick={skip}>Skip this step</button>}
        <button className="button button-gold" disabled={busy}>{busy ? 'Saving your profile…' : step === 3 ? 'Finish setup' : 'Continue'} <span>→</span></button>
      </div>
      <p className="onboarding-privacy">Your details stay private. You can edit or remove them anytime.</p>
    </form>
  </div>
}

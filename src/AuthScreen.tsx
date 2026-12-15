import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { gsap } from 'gsap'
import { supabase } from './api'
import './AuthScreen.css'

type AuthMode = 'login' | 'signup' | 'recovery' | 'update'
type Props = { initialMode: 'login' | 'signup' | 'update'; onClose: () => void; onNotice: (message: string) => void }

export function AuthScreen({ initialMode, onClose, onNotice }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const imagePanel = useRef<HTMLDivElement>(null)
  const contentPanel = useRef<HTMLDivElement>(null)
  const formBody = useRef<HTMLFormElement>(null)
  const modeRef = useRef<AuthMode>(initialMode)
  const closeTween = useRef<gsap.core.Timeline | null>(null)
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useLayoutEffect(() => {
    localStorage.removeItem('pos-auth-mode')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const context = gsap.context(() => {
      if (reduced) return
      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
      const reveals = root.current?.querySelectorAll('.auth-reveal')
      timeline
        .fromTo(imagePanel.current, { autoAlpha: 0, xPercent: -4 }, { autoAlpha: 1, xPercent: 0, duration: 0.72 })
        .fromTo(contentPanel.current, { autoAlpha: 0, x: 26 }, { autoAlpha: 1, x: 0, duration: 0.58 }, '-=0.43')
      if (reveals?.length) timeline.fromTo(reveals, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.055, clearProps: 'transform' }, '-=0.34')
    }, root)
    return () => { closeTween.current?.kill(); context.revert() }
  }, [])

  useLayoutEffect(() => {
    if (modeRef.current === mode || !formBody.current) return
    modeRef.current = mode
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const context = gsap.context(() => {
      const heading = root.current?.querySelector('.auth-heading-group')
      const targets = [heading, formBody.current].filter((target): target is HTMLElement => target instanceof HTMLElement)
      if (targets.length) gsap.fromTo(targets, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' })
    }, root)
    return () => context.revert()
  }, [mode])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) closeScreen() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const closeScreen = (force = false) => {
    if (busy && !force) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onClose(); return }
    closeTween.current?.kill()
    closeTween.current = gsap.timeline({ onComplete: onClose })
      .to(contentPanel.current, { autoAlpha: 0, x: 18, duration: 0.2, ease: 'power2.in' })
      .to(imagePanel.current, { autoAlpha: 0, xPercent: -3, duration: 0.2, ease: 'power2.in' }, '-=0.08')
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      if (!supabase) throw new Error('Account access is not configured yet. Please try again later.')
      if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
        onNotice('You’re signed in. Syncing your style space…')
        closeScreen(true)
      } else if (mode === 'update') {
        if (password.length < 8) throw new Error('Choose a password with at least 8 characters.')
        if (password !== confirmPassword) throw new Error('Those passwords don’t match yet.')
        const { error: authError } = await supabase.auth.updateUser({ password })
        if (authError) throw authError
        onNotice('Your password has been updated.')
        closeScreen(true)
      } else if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({ email, password, options: { data: { display_name: name } } })
        if (authError) throw authError
        if (!data.session) {
          onNotice('Check your email to confirm your new account, then sign in.')
          closeScreen(true)
        } else {
          onNotice('Your account is ready. Let’s set up your style profile.')
          closeScreen(true)
        }
      } else {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
        if (authError) throw authError
        setNotice('If an account exists for that address, a password reset link is on its way.')
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'We couldn’t complete that request. Please try again.')
    } finally { setBusy(false) }
  }

  const continueWithGoogle = async () => {
    setError('')
    if (!supabase) { setError('Account access is not configured yet. Please try again later.'); return }
    const { error: authError } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })
    if (authError) setError(authError.message.toLowerCase().includes('provider')
      ? 'Google sign-in is not enabled for this project yet. Use email, or enable Google under Supabase Authentication providers.'
      : authError.message)
  }

  const title = mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create your atelier' : mode === 'update' ? 'Choose a new password' : 'Reset password'
  const subtitle = mode === 'login' ? 'Sign in to your private styling and lifestyle workspace.' : mode === 'signup' ? 'Create a personal space for your wardrobe, looks, and routines.' : mode === 'update' ? 'Use a new password to secure your account.' : 'We’ll send you a link to choose a new password.'

  return <div className="auth-screen" ref={root} role="dialog" aria-modal="true" aria-labelledby="auth-heading">
    <div className="auth-image-panel" ref={imagePanel}>
      <img src="/assets/auth-fashion-garment.svg" alt="Matte black wool overshirt from the supplied PersonalOS wardrobe design"/>
      <div className="auth-image-shade"/><a href="#top" className="auth-image-caption"><b>PERSONALOS</b><span>Your Style. Your Routine. Your Evolution.</span></a>
    </div>
    <main className="auth-content-panel" ref={contentPanel}>
      <button type="button" className="auth-close" aria-label="Close sign in" onClick={() => closeScreen()}>×</button>
      <div className="auth-content-inner">
        <div className="auth-heading-group auth-reveal"><span className="auth-overline">ATELIER ACCESS</span><h1 id="auth-heading">{title}</h1><p>{subtitle}</p></div>
        {mode !== 'update' && <div className="auth-mode-tabs auth-reveal" role="tablist" aria-label="Account access">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => { setError(''); setNotice(''); setMode('login') }}>Login</button>
          <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => { setError(''); setNotice(''); setMode('signup') }}>Sign up</button>
          <button type="button" role="tab" aria-selected={mode === 'recovery'} className={mode === 'recovery' ? 'active' : ''} onClick={() => { setError(''); setNotice(''); setMode('recovery') }}>Recovery</button>
        </div>}
        {mode !== 'update' && <><button type="button" className="auth-google auth-reveal" onClick={() => void continueWithGoogle()} disabled={busy}><span aria-hidden="true">G</span>Continue with Google</button>
        <div className="auth-divider auth-reveal"><i/><span>or with email</span><i/></div></>}
        <form ref={formBody} className="auth-fields auth-reveal" onSubmit={(event) => void submit(event)}>
          {mode === 'signup' && <label className="auth-field"><span>Full name</span><input autoComplete="name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} placeholder="Arjun Mehta"/></label>}
          {mode !== 'update' && <label className="auth-field"><span>Email address</span><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="arjun@atelier.in"/></label>}
          {mode !== 'recovery' && <label className="auth-field"><span className="auth-password-label">{mode === 'update' ? 'New password' : 'Password'}{mode === 'login' && <button type="button" onClick={() => { setError(''); setNotice(''); setMode('recovery') }}>Forgot password?</button>}</span><input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'login' ? undefined : 8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'login' ? 'Enter your password' : 'At least 8 characters'}/></label>}
          {mode === 'update' && <label className="auth-field"><span>Confirm new password</span><input type="password" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter the new password again"/></label>}
          {error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="auth-success" role="status">{notice}</p>}
          <button type="submit" className="auth-submit" disabled={busy}>{busy ? 'One moment…' : mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create Account' : mode === 'update' ? 'Update Password' : 'Send Recovery Link'}<span>→</span></button>
        </form>
        <p className="auth-privacy-note auth-reveal">Your account is yours. Profile details are optional and can be updated at any time.</p>
      </div>
    </main>
  </div>
}

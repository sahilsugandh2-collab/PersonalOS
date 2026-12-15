import './MarketingLanding.css'

type Props = { onStart: () => void; onSignIn: () => void }

const features = [
  { number: '01', icon: '▦', title: 'A wardrobe you can actually use', text: 'Add clothes with a photo or a few details. Keep the pieces you own in one searchable place.' },
  { number: '02', icon: '✳', title: 'Outfits for your real plans', text: 'Share the occasion, weather, and style you have in mind. Get ideas that begin with your own wardrobe.' },
  { number: '03', icon: '◇', title: 'A more thoughtful next buy', text: 'See where a wardrobe gap might be and explore complementary pieces before you shop.' },
  { number: '04', icon: '◌', title: 'Routines that fit your day', text: 'Keep simple hair, skincare, and wellbeing notes alongside the style details you choose to track.' },
]

const faqs = [
  ['Do I need to buy new clothes?', 'No. PersonalOS is designed to start with your own wardrobe. Shopping ideas are optional, and you can use the app to find new combinations from pieces you already have.'],
  ['How does outfit advice work?', 'You choose the occasion and style direction, then share any details you want the stylist to consider. Advice uses your saved wardrobe and the information you provide.'],
  ['Do I have to share body or skin details?', 'No. Profile details are optional. PersonalOS does not scan your body or diagnose skin, hair, or health conditions.'],
  ['What does it cost?', 'You can create an account and start building your wardrobe for free. A paid plan is planned, but pricing and checkout are not available yet.'],
]

export function MarketingLanding({ onStart, onSignIn }: Props) {
  return (
    <div className="marketing-page">
      <header className="marketing-nav">
        <a className="marketing-brand" href="#top" aria-label="PersonalOS home"><span>p.</span><b>PERSONALOS<small>YOUR STYLE, IN YOUR HANDS</small></b></a>
        <nav aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#features">What you can do</a><a href="#plans">Plans</a><a href="#faq">FAQ</a></nav>
        <div className="marketing-nav-actions"><button className="marketing-signin" onClick={onSignIn}>Sign in</button><button className="marketing-button compact" onClick={onStart}>Start for free <span>↗</span></button></div>
      </header>

      <main id="top">
        <section className="marketing-hero">
          <div className="marketing-hero-copy">
            <span className="marketing-kicker"><i/> A PERSONAL STYLE SPACE</span>
            <h1>More outfits.<br/><em>Less “nothing to wear.”</em></h1>
            <p>Make your wardrobe work harder. PersonalOS helps you organize what you own, plan a look for the day, and shop with a little more intention.</p>
            <div className="marketing-hero-actions"><button className="marketing-button" onClick={onStart}>Build my free wardrobe <span>→</span></button><a className="marketing-text-link" href="#how-it-works">Take a look around <span>↓</span></a></div>
            <div className="marketing-proofline"><span className="proof-spark">✳</span><span>Start with your closet.<br/><b>New clothes are optional.</b></span><i/></div>
          </div>
          <div className="marketing-hero-art" aria-label="Preview of a PersonalOS outfit edit">
            <div className="art-note note-top">YOUR DAILY EDIT <span>NO. 01</span></div>
            <div className="editorial-frame"><div className="editorial-sun"/><div className="editorial-figure"><i className="figure-hair"/><i className="figure-face"/><i className="figure-neck"/><i className="figure-jacket"/><i className="figure-shirt"/><i className="figure-trousers"/><i className="figure-shoe shoe-left"/><i className="figure-shoe shoe-right"/></div><div className="editorial-side-label">MONDAY / CITY LAYERS</div><span className="editorial-mark">P.</span></div>
            <article className="look-preview"><span className="look-preview-icon">✳</span><div><small>A SAMPLE STYLE NOTE</small><strong>Keep the layers easy.</strong><p>Try your relaxed shirt with a light jacket and the shoes you reach for most.</p></div><span className="preview-arrow">↗</span></article>
            <div className="art-note note-bottom">MADE AROUND WHAT YOU OWN <span>✦</span></div>
          </div>
          <a className="scroll-cue" href="#how-it-works">SCROLL TO EXPLORE <span>↓</span></a>
        </section>

        <section className="marketing-intro" id="how-it-works">
          <p className="marketing-kicker">A SMALLER STEP TOWARD GETTING DRESSED</p>
          <h2>Your closet has more possibilities<br/>than it gets credit for.</h2>
          <p className="intro-copy">PersonalOS brings your clothes, outfit ideas, and personal style notes together—so getting dressed can feel a little less like starting over every morning.</p>
          <div className="steps-row"><article><span>01 / ADD</span><div className="step-icon">＋</div><h3>Bring your wardrobe in</h3><p>Upload a clothing photo or add a piece by hand. Keep the details that help you find it later.</p></article><b className="step-connector">→</b><article><span>02 / ASK</span><div className="step-icon">✳</div><h3>Tell us about the day</h3><p>Choose an occasion and style direction. Add a note about the weather or how you want to feel.</p></article><b className="step-connector">→</b><article><span>03 / WEAR</span><div className="step-icon">↗</div><h3>Make the look yours</h3><p>Explore a closet-first outfit idea, save the looks you like, and adapt them to your day.</p></article></div>
        </section>

        <section className="marketing-features" id="features">
          <div className="features-heading"><div><p className="marketing-kicker">A LITTLE MORE PERSONAL</p><h2>One place for your<br/><em>everyday style.</em></h2></div><p>Not another feed to keep up with. A practical space for your clothes, your plans, and the details you choose to share.</p></div>
          <div className="feature-cards">{features.map((feature) => <article className="feature-card" key={feature.number}><div className="feature-card-top"><span>{feature.number} / PERSONALOS</span><i>{feature.icon}</i></div><h3>{feature.title}</h3><p>{feature.text}</p><a href="#plans">Explore the free plan <span>↗</span></a></article>)}</div>
          <div className="care-strip"><div className="care-orbit">◌</div><div><span>YOUR DETAILS, YOUR CHOICE</span><strong>Style advice should feel personal, never prescriptive.</strong><p>Share profile details only if they’re useful to you. Outfit suggestions start with your own preferences and wardrobe.</p></div><a href="#faq">Our approach <span>→</span></a></div>
        </section>

        <section className="marketing-plans" id="plans">
          <div className="plans-heading"><p className="marketing-kicker">START WHERE YOU ARE</p><h2>A good wardrobe day<br/>starts for free.</h2><p>Build your closet first. Choose what comes next when it’s useful to you.</p></div>
          <div className="plan-cards">
            <article className="plan-card plan-free"><div className="plan-topline"><span>01 / OPEN TO EVERYONE</span><i>✳</i></div><h3>The Everyday Edit</h3><div className="plan-price">Free <small>to get started</small></div><p className="plan-description">A place to begin organizing your style.</p><ul><li>Personal style profile</li><li>Digital wardrobe with photo or manual entry</li><li>Outfit planning and saved looks</li><li>Personal notes and preferences</li></ul><button className="marketing-button" onClick={onStart}>Create my free account <span>→</span></button><small className="plan-footnote">No card details requested by this page.</small></article>
            <article className="plan-card plan-next"><div className="plan-topline"><span>02 / IN THE WORKS</span><i>✦</i></div><h3>PersonalOS Plus</h3><div className="plan-price">Coming soon</div><p className="plan-description">More room for your style routine as the app grows.</p><ul><li>Expanded AI styling assistance</li><li>More ways to plan and revisit outfits</li><li>Wardrobe gap and shopping suggestions</li><li>Additional personal style tools</li></ul><button className="plan-notify" onClick={onStart}>Explore PersonalOS first <span>↗</span></button><small className="plan-footnote">Pricing and paid features are not available yet.</small></article>
          </div>
        </section>

        <section className="marketing-faq" id="faq"><div><p className="marketing-kicker">GOOD QUESTIONS</p><h2>Before you<br/><em>make it yours.</em></h2><p>Start simple. Add more only when it helps.</p></div><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>＋</span></summary><p>{answer}</p></details>)}</div></section>

        <section className="marketing-final"><span className="marketing-kicker">YOUR CLOSET, WITH A LITTLE MORE CLARITY</span><h2>Get dressed with<br/><em>what you already love.</em></h2><p>Start building your personal style space today.</p><button className="marketing-button" onClick={onStart}>Start for free <span>→</span></button><div className="final-spark">✳</div></section>
      </main>

      <footer className="marketing-footer"><a className="marketing-brand" href="#top"><span>p.</span><b>PERSONALOS<small>YOUR STYLE, IN YOUR HANDS</small></b></a><p>Thoughtful style, built around your everyday.</p><nav><a href="#how-it-works">How it works</a><a href="#plans">Plans</a><a href="#faq">FAQ</a><button onClick={onSignIn}>Sign in</button></nav><small>© {new Date().getFullYear()} PersonalOS</small></footer>
    </div>
  )
}


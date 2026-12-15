import { useState } from 'react'
import { setPatch } from '../lib/store.js'
import { dict } from '../lib/i18n.js'
import { sfx } from '../lib/audio.js'
import Dragon from '../components/Dragon.jsx'

export default function Onboard() {
  const [locale, setLocale] = useState('pt-PT')
  const [age, setAge] = useState('4')
  const t = dict(locale)

  function begin() {
    sfx.good()
    setPatch({ profile: { locale, ageBand: age, nickname: '', createdAt: Date.now() } })
  }

  return (
    <div className="onboard">
      <Dragon size={120} />
      <h1 className="onboard-title">{t.appName}</h1>
      <p className="tagline">{t.tagline}</p>

      <div className="onboard-block">
        <div className="onboard-label">{t.chooseLanguage}</div>
        <div className="seg">
          <button
            className={`seg-btn ${locale === 'pt-PT' ? 'active' : ''}`}
            onClick={() => setLocale('pt-PT')}
          >
            🇵🇹 Português
          </button>
          <button
            className={`seg-btn ${locale === 'en-CA' ? 'active' : ''}`}
            onClick={() => setLocale('en-CA')}
          >
            🇨🇦 English
          </button>
        </div>
      </div>

      <div className="onboard-block">
        <div className="onboard-label">{t.chooseAge}</div>
        <div className="seg">
          {['3', '4', '5'].map((a) => (
            <button key={a} className={`seg-btn ${age === a ? 'active' : ''}`} onClick={() => setAge(a)}>
              {a}
            </button>
          ))}
        </div>
      </div>

      <button className="big-btn" onClick={begin}>
        {t.start}
      </button>
      <p className="privacy-line">🔒 {t.privacyLine}</p>
    </div>
  )
}

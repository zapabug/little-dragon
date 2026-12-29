import { useApp } from '../lib/store.js'
import { dict } from '../lib/i18n.js'
import { isGray, visibleGames } from '../lib/learnFirst.js'
import { useGrayTap } from '../lib/useGrayTap.js'
import HoldButton from '../components/HoldButton.jsx'
import Dragon from '../components/Dragon.jsx'
import { Icon } from '../components/Icons.jsx'

const PILLAR_STYLE = { reading: 'green', math: 'blue', thinking: 'purple', creative: 'yellow', play: 'coral' }
const PILLAR_ICON = { reading: 'book', math: 'blocks', thinking: 'puzzle', creative: 'kite', play: 'ball' }
const PILLARS = ['reading', 'math', 'thinking', 'creative', 'play']

export default function KidHome({ onParent, onPillar }) {
  const app = useApp()
  const t = dict(app.profile.locale)
  const { shaking, tapGray } = useGrayTap(t, app.profile.locale)

  return (
    <div className="kid-home">
      <header className="kid-header">
        <div className="kid-header-dragon">
          <Dragon size={104} />
        </div>
        <div className="star-jar">
          <Icon name="star" size={34} />
          <span className="star-count">{app.stars}</span>
        </div>
        <div className="parent-corner">
          <HoldButton onDone={onParent} duration={1500} title={t.parentZone}>
            <Icon name="gear" size={30} />
          </HoldButton>
        </div>
      </header>

      <div className="pillar-grid">
        {PILLARS.map((p) => {
          const games = visibleGames(app, p)
          if (!games.length) return null // BEH-19
          const gray = games.every((id) => isGray(app, id)) // BEH-18
          return (
            <button
              key={p}
              className={`pillar-card ${PILLAR_STYLE[p]} ${gray ? 'gray' : ''} ${shaking === p ? 'shake' : ''}`}
              onClick={() => (gray ? tapGray(p) : onPillar(p))}
              aria-disabled={gray}
              aria-label={t.pillarNames[p]}
            >
              <Icon name={PILLAR_ICON[p]} size={76} />
              <span className="card-name">{t.pillarNames[p]}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

import { useApp } from '../lib/store.js'
import { dict } from '../lib/i18n.js'
import { gamesForPillar, GAMES } from '../lib/games.js'
import { Icon } from '../components/Icons.jsx'

export default function ActivityPicker({ pillar, onExit, onOpen }) {
  const app = useApp()
  const t = dict(app.profile.locale)

  return (
    <div className="picker">
      <div className="activity-top">
        <button className="round-btn" onClick={onExit} aria-label={t.back}>
          <Icon name="arrowLeft" size={28} />
        </button>
      </div>
      <div className="picker-grid">
        {gamesForPillar(pillar).map((id) => (
          <button key={id} className="tile-btn" onClick={() => onOpen(id)} aria-label={GAMES[id].skill ? t.skillNames[GAMES[id].skill] : t.a11y.dressDragon}>
            <Icon name={GAMES[id].icon} size={84} />
          </button>
        ))}
      </div>
    </div>
  )
}

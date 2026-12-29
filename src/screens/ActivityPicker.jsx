import { useApp } from '../lib/store.js'
import { dict } from '../lib/i18n.js'
import { gameName, gameOf } from '../lib/games.js'
import { isGray, visibleGames } from '../lib/learnFirst.js'
import { useGrayTap } from '../lib/useGrayTap.js'
import { GameIcon, Icon } from '../components/Icons.jsx'

export default function ActivityPicker({ pillar, onExit, onOpen }) {
  const app = useApp()
  const t = dict(app.profile.locale)
  const { shaking, tapGray } = useGrayTap(t, app.profile.locale)

  return (
    <div className="picker">
      <div className="activity-top">
        <button className="round-btn" onClick={onExit} aria-label={t.back}>
          <Icon name="arrowLeft" size={28} />
        </button>
      </div>
      <div className="picker-grid">
        {visibleGames(app, pillar).map((id) => {
          const gray = isGray(app, id)
          return (
            <button
              key={id}
              className={`tile-btn ${gray ? 'gray' : ''} ${shaking === id ? 'shake' : ''}`}
              onClick={() => (gray ? tapGray(id) : onOpen(id))}
              aria-disabled={gray}
              aria-label={gameName(t, app, id)}
            >
              <GameIcon game={gameOf(app, id)} size={84} />
              <span className="card-name">{gameName(t, app, id)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

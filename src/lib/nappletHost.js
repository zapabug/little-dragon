import {
  createShellBridge,
  denyNappletReferrer,
  installNappletFramePolicy,
  originRegistry,
  prepareNappletSrcdoc,
} from '@kehto/shell'

// Runs napplets in their sandbox (NAP-01). Loaded only when a napplet opens.
export const DOMAINS = ['shell', 'storage'] // what a game gets; everything else is off

const nothing = () => {}
const running = new Map() // window id -> what to do when the host stops that game
let bridge = null
let runs = 0

function start() {
  // The adapter needs every hook; there are no relays, windows, keys or logins here.
  bridge = createShellBridge({
    relayPool: {
      getRelayPool: () => null,
      trackSubscription: nothing,
      untrackSubscription: nothing,
      openScopedRelay: nothing,
      closeScopedRelay: nothing,
      publishToScopedRelay: () => false,
      selectRelayTier: () => [],
    },
    relayConfig: {
      addRelay: nothing,
      removeRelay: nothing,
      getRelayConfig: () => ({ discovery: [], super: [], outbox: [] }),
      getNip66Suggestions: () => null,
    },
    windowManager: { createWindow: () => null },
    auth: { getUserPubkey: () => null, getSigner: () => null },
    config: { getNappUpdateBehavior: () => 'silent-reprompt' },
    hotkeys: { executeHotkeyFromForward: nothing },
    workerRelay: { getWorkerRelay: () => null },
    crypto: { verifyEvent: async () => false },
    capabilities: { resolveEnvironment: () => ({ domains: DOMAINS, services: [] }) },
    onNappletRevoked: ({ windowId, detail }) => {
      console.warn(`napplet stopped: ${detail}`)
      running.get(windowId)?.()
    },
  })
  window.addEventListener('message', bridge.handleMessage)
  installNappletFramePolicy(document) // no frame of this page may load anything from a network
}

// NAP-08: nothing reaches the speakers. Runs in the frame, before the game's own code.
const SILENCE = `<script>(() => {
  const connect = AudioNode.prototype.connect
  AudioNode.prototype.connect = function (to, ...rest) {
    return to instanceof AudioDestinationNode ? to : connect.call(this, to, ...rest)
  }
  const play = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function () {
    this.muted = true
    return play.call(this)
  }
})()</script>`

function prepare(html, sound) {
  const head = /<head[^>]*>/i
  const quiet = sound ? html : head.test(html) ? html.replace(head, (tag) => tag + SILENCE) : SILENCE + html
  return prepareNappletSrcdoc(quiet, { domains: DOMAINS })
}

// throws when a file could never run here
export const checkGame = (html) => void prepare(html, true)

// Puts the game in `parent` and returns the function that ends it.
export function runGame(parent, id, html, { sound, onStopped }) {
  if (!bridge) start()
  const srcdoc = prepare(html, sound)
  const windowId = `game-${++runs}`
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', 'allow-scripts')
  denyNappletReferrer(frame)
  parent.append(frame)
  // Saves are filed under this identity. The fixed second half keeps them when
  // a parent installs a new version (NAP-09); the file itself was checked when it was downloaded.
  originRegistry.register(frame.contentWindow, windowId, { dTag: id, aggregateHash: 'any-version' })
  const stopWatching = bridge.observeFrame(frame, windowId)
  running.set(windowId, onStopped)
  frame.srcdoc = srcdoc
  frame.focus()

  return () => {
    running.delete(windowId)
    stopWatching()
    bridge.runtime.destroyWindow(windowId)
    bridge.runtime.sessionRegistry.unregister(windowId)
    originRegistry.unregister(windowId)
    frame.remove()
  }
}

import { useEffect, useState } from 'react'
import { ChatPanel } from './components/chat/ChatPanel'
import { CharacterOverlay } from './components/character/CharacterOverlay'

type Route = 'character' | 'chat'

function getRoute(): Route {
  const hash = window.location.hash.replace('#/', '').replace('#', '')
  if (hash === 'character') return 'character'
  return 'chat'
}

export function App() {
  const [route] = useState<Route>(getRoute)

  useEffect(() => {
    // Set HTML class for different window styling
    if (route === 'character') {
      document.documentElement.classList.add('character-window')
    } else {
      document.documentElement.classList.add('chat-window')
    }
  }, [route])

  if (route === 'character') {
    return <CharacterOverlay />
  }

  return <ChatPanel />
}

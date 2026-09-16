import { useState, useEffect, useReducer } from 'react'
import { GameContext } from './GameContext.js'
import { ACTIONS, SAVE_KEY, TICK_MS, gameReducer, initialState, restoreGame, serializeGame } from './gameState.js'

function loadGame() {
  try { return restoreGame(localStorage.getItem(SAVE_KEY)) }
  catch { return initialState }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadGame)
  const [saveStatus, setSaveStatus] = useState('正在儲存…')
  const { stats, action } = state
  const isAnimating = Boolean(ACTIONS[action])

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) dispatch({ type: 'tick' })
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!ACTIONS[action]) return
    const timer = setTimeout(() => dispatch({ type: 'finish', action }), ACTIONS[action].duration)
    return () => clearTimeout(timer)
  }, [action])

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, serializeGame(state))
      // Report the result of synchronizing with browser storage.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSaveStatus('進度已自動儲存於此瀏覽器')
    } catch { setSaveStatus('無法儲存，關閉頁面後進度將遺失') }
  }, [state])

  const warning = stats.hunger < 20 ? '小橘肚子餓了，記得餵食。'
    : stats.energy < 22 && action !== 'sleep' ? '體力不足，讓小橘睡一會兒。'
    : stats.clean < 20 ? '毛毛髒了，幫小橘梳梳毛。'
    : stats.happy < 25 ? '小橘有點無聊，陪牠玩一下吧。' : null

  return <GameContext.Provider value={{ ...state, isAnimating, warning, saveStatus,
    feed: () => dispatch({ type: 'start', action: 'eat' }),
    play: () => dispatch({ type: 'start', action: 'play' }),
    groom: () => dispatch({ type: 'start', action: 'groom' }),
    sleep: () => dispatch({ type: 'sleep' }),
  }}>{children}</GameContext.Provider>
}

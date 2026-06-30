import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const GameContext = createContext(null)

export function GameProvider({ children }) {
  const [stats, setStats] = useState({ hunger: 70, happy: 80, energy: 90, clean: 85 })
  const [action, setAction] = useState('idle')
  const [day, setDay] = useState(1)
  const [log, setLog] = useState('點按鈕開始照顧小橘！')

  const clamp = v => Math.max(0, Math.min(100, Math.round(v)))

  useEffect(() => {
    const timer = setInterval(() => {
      setStats(s => ({
        hunger: clamp(s.hunger - 4),
        happy:  clamp(s.happy - 2),
        energy: clamp(s.energy - 1),
        clean:  clamp(s.clean - 1),
      }))
      setDay(d => d + 1)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (stats.hunger < 20) setLog('⚠️ 小橘快餓壞了！')
    else if (stats.happy < 25) setLog('⚠️ 小橘很不開心！')
    else if (stats.clean < 20) setLog('⚠️ 小橘好髒，快梳毛！')
  }, [stats])

  const doAction = useCallback((name, statChanges, duration, message) => {
    if (action === 'sleep' && name !== 'sleep') {
      setLog('貓咪在睡覺，先叫醒牠！')
      return
    }
    setStats(s => {
      const next = { ...s }
      Object.entries(statChanges).forEach(([k, v]) => { next[k] = clamp(s[k] + v) })
      return next
    })
    setAction(name)
    setLog(message)
    setTimeout(() => setAction('idle'), duration)
  }, [action])

  const feed  = () => {
    if (stats.hunger >= 95) { setLog('小橘已經吃很飽了！'); return }
    doAction('eat', { hunger: 28, happy: 5 }, 2000, '餵了小橘！飽足 +28')
  }
  const play  = () => {
    if (stats.energy < 15) { setLog('小橘太累了，讓牠睡一下！'); return }
    doAction('play', { happy: 22, energy: -22, hunger: -12, clean: -10 }, 3000, '和小橘玩耍！快樂 +22')
  }
  const groom = () => doAction('groom', { clean: 32, happy: 8 }, 2000, '幫小橘梳毛！清潔 +32')
  const sleep = useCallback(() => {
    if (action === 'sleep') {
      setStats(s => ({ ...s, energy: clamp(s.energy + 35) }))
      setAction('idle')
      setLog('小橘睡醒了！體力 +35')
    } else {
      setAction('sleep')
      setLog('小橘去睡覺了 zzz')
    }
  }, [action])

  return (
    <GameContext.Provider value={{ stats, action, day, log, feed, play, groom, sleep }}>
      {children}
    </GameContext.Provider>
  )
}

// 所有元件都用這個 hook 取得同一份狀態
export function useGameStore() {
  return useContext(GameContext)
}
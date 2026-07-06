import { useState, useEffect, useCallback, useMemo } from 'react'
import { GameContext } from './GameContext.js'

// export const GameContext = createContext(null)

export function GameProvider({ children }) {
  const [stats, setStats] = useState({ hunger: 70, happy: 80, energy: 90, clean: 85 })
  const [action, setAction] = useState('idle')
  const [isAnimating, setIsAnimating] = useState(false)
  const [day, setDay] = useState(1)
  const [log, setLog] = useState('點按鈕開始照顧小橘！')

  const clamp = v => Math.max(0, Math.min(100, Math.round(v)))

  useEffect(() => {
    const timer = setInterval(() => {
      if (isAnimating) return // 動畫進行中暫停時間流逝
      setStats(s => ({
        hunger: clamp(s.hunger - 4),
        happy:  clamp(s.happy - 2),
        energy: clamp(s.energy - 1),
        clean:  clamp(s.clean - 1),
      }))
      setDay(d => d + 1)
    }, 5000)
    return () => clearInterval(timer)
  }, [isAnimating])

  const warningLog = useMemo(() => {
    if (stats.hunger < 20) return '⚠️ 小橘快餓壞了！'
    if (stats.happy < 25) return '⚠️ 小橘很不開心！'
    if (stats.clean < 20) return '⚠️ 小橘好髒，快梳毛！'
    return null
  }, [stats])

  const doAction = useCallback((name, statChanges, duration, message) => {
    if (isAnimating) return   // 動畫中不能觸發新動作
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
    setIsAnimating(true)   // 動畫開始，鎖住按鈕
    setLog(message)
    setTimeout(() => {
      // 動畫結束才更新數值
      setStats(s => {
        const next = { ...s }
        Object.entries(statChanges).forEach(([k, v]) => { next[k] = clamp(s[k] + v) })
        return next
      })
      setAction('idle')
      setIsAnimating(false)                    // 解鎖按鈕
    }, duration)
  }, [action, isAnimating])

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
      if (isAnimating) return     // 動畫中不能觸發
      setStats(s => ({ ...s, energy: clamp(s.energy + 35) }))
      setAction('idle')
      setLog('小橘睡醒了！體力 +35')
    } else {
      setAction('sleep')
      setLog('小橘去睡覺了 zzz')
    }
  }, [action, isAnimating])

  return (
    <GameContext.Provider value={{
      stats, action, isAnimating, day,
      log: warningLog || log,   // 警告優先，沒警告才顯示動作訊息
      feed, play, groom, sleep
    }}>
      {children}
    </GameContext.Provider>
  )
}

// // 所有元件都用這個 hook 取得同一份狀態
// export function useGameStore() {
//   return useContext(GameContext)
// }
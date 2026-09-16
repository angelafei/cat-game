export const SAVE_KEY = 'cat-game-save-v1'
export const TICK_MS = 5000
export const ACTIONS = {
  eat: { duration: 2000, changes: { hunger: 28, happy: 5 }, message: '吃飽好幸福！飽足 +28、快樂 +5' },
  play: { duration: 3000, changes: { happy: 22, energy: -22, hunger: -12, clean: -10 }, message: '玩得好開心！快樂 +22、體力 −22、飽足 −12、清潔 −10' },
  groom: { duration: 2800, changes: { clean: 32, happy: 8 }, message: '毛毛好柔順！清潔 +32、快樂 +8' },
}
export const initialState = {
  stats: { hunger: 70, happy: 80, energy: 90, clean: 85 },
  day: 1, ticks: 0, action: 'idle', log: '點按鈕開始照顧小橘！',
}
const clamp = value => Math.max(0, Math.min(100, Math.round(value)))
function changeStats(stats, changes) {
  return Object.fromEntries(Object.entries(stats).map(([key, value]) => [key, clamp(value + (changes[key] || 0))]))
}
export function restoreGame(raw) {
  try {
    const saved = JSON.parse(raw)
    if (saved?.version !== 1 || !Number.isSafeInteger(saved.day) || saved.day < 1 ||
      !Number.isInteger(saved.ticks) || saved.ticks < 0 || saved.ticks >= 12 ||
      !Object.keys(initialState.stats).every(key => Number.isFinite(saved.stats?.[key]) && saved.stats[key] >= 0 && saved.stats[key] <= 100)) return initialState
    return { ...initialState, stats: Object.fromEntries(Object.keys(initialState.stats).map(key => [key, clamp(saved.stats[key])])), day: saved.day, ticks: saved.ticks, log: '歡迎回來！已讀取小橘的照顧進度。' }
  } catch { return initialState }
}
export function serializeGame(state) {
  return JSON.stringify({ version: 1, stats: state.stats, day: state.day, ticks: state.ticks })
}
export function gameReducer(state, event) {
  const busy = state.action !== 'idle' && state.action !== 'sleep'
  switch (event.type) {
    case 'tick': {
      if (busy) return state
      const sleeping = state.action === 'sleep'
      const ticks = state.ticks + 1
      return { ...state, ticks: ticks % 12, day: state.day + (ticks === 12 ? 1 : 0),
        stats: changeStats(state.stats, { hunger: sleeping ? -2 : -4, happy: sleeping ? 0 : -2, energy: sleeping ? 7 : -1, clean: -1 }) }
    }
    case 'sleep':
      if (busy) return state
      return { ...state, action: state.action === 'sleep' ? 'idle' : 'sleep', log: state.action === 'sleep' ? '小橘醒來了，伸個懶腰！' : '小橘睡著了，每 5 秒恢復 7 點體力。' }
    case 'start':
      if (state.action !== 'idle' || !ACTIONS[event.action]) return state
      if (event.action === 'eat' && state.stats.hunger >= 95) return { ...state, log: '小橘已經吃很飽了！' }
      if (event.action === 'play' && state.stats.energy < 22) return { ...state, log: '玩耍需要 22 點體力，先讓小橘睡一下！' }
      return { ...state, action: event.action, log: { eat: '小橘正在吃點心…', play: '陪小橘玩一下…', groom: '正在幫小橘梳毛…' }[event.action] }
    case 'finish':
      if (!busy || event.action !== state.action) return state
      return { ...state, action: 'idle', stats: changeStats(state.stats, ACTIONS[state.action].changes), log: ACTIONS[state.action].message }
    default: return state
  }
}

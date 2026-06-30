import { useGameStore } from './useGameStore.jsx'
import styles from './ActionBar.module.css'

export function ActionBar() {
  const { feed, play, groom, sleep, action, log } = useGameStore()
  const fns = { feed, play, groom, sleep }

  const isSleeping = action === 'sleep'

  const BUTTONS = [
  { label: '餵食', desc: '補充飽足度', fn: 'feed', emoji: '🍗' },
  { label: '玩耍', desc: '消耗體力與清潔度', fn: 'play', emoji: '🧶' },
  { label: '梳毛', desc: '提升清潔值', fn: 'groom', emoji: '✨' },
  isSleeping
      ? { label: '叫醒', desc: '結束睡眠', fn: 'sleep', emoji: '⏰' }
      : { label: '睡覺', desc: '恢復體力', fn: 'sleep', emoji: '💤' },
]

  return (
    <div className={styles.bar}>
      {/* 提示文字 */}
      <div className={styles.tips}>
        💡 {log || '記得均衡照顧小橘，牠會更開心喔！'}
      </div>

      {/* 四個大卡片 */}
      <div className={styles.grid}>
        {BUTTONS.map(({ label, desc, fn, emoji }) => (
          <button
            key={fn}
            onClick={fns[fn]}
            className={styles.btn}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'
            }}
            onMouseDown={e => {
              e.currentTarget.style.transform = 'scale(0.97)'
            }}
            onMouseUp={e => {
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
          >
            <div className={styles.emoji}>{emoji}</div>
            <div className={styles.label}>{label}</div>
            <div className={styles.desc}>{desc}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
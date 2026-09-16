import { useGameStore } from './useGameStore.js'
import styles from './GameUI.module.css'

const STATS = [
  { key: 'hunger', label: '飽足', color: '#D99839', emoji: '🍗' },
  { key: 'happy', label: '快樂', color: '#D7808C', emoji: '😊' },
  { key: 'energy', label: '體力', color: '#83A078', emoji: '⚡' },
  { key: 'clean', label: '清潔', color: '#9B8AC0', emoji: '✨' },
]

export function GameUI() {
  const { stats, day, action } = useGameStore()
  const mood = action === 'sleep' ? { emoji: '😴', text: '睡夢中' }
    : stats.hunger < 25 ? { emoji: '😿', text: '肚子餓了' }
    : stats.energy < 22 ? { emoji: '🥱', text: '想睡一下' }
    : stats.clean < 20 ? { emoji: '🛁', text: '想梳毛' }
    : stats.happy > 75 ? { emoji: '😊', text: '心情很好' }
    : stats.happy > 50 ? { emoji: '🙂', text: '悠閒自在' }
    : { emoji: '😐', text: '想要陪伴' }

  return <aside className={styles.panel} aria-label="小橘的狀態">
    <div className={styles.identity}>
      <div><span className={styles.eyebrow}>今天也要好好照顧</span><h2>小橘 <span className={styles.stage}>{day < 7 ? '幼貓' : day < 21 ? '少年貓' : '成貓'}</span></h2></div>
      <div className={styles.dayBadge}>陪伴第 <strong>{day}</strong> 天</div>
      <div className={styles.mood}><span aria-hidden="true">{mood.emoji}</span>{mood.text}</div>
    </div>
    <div className={styles.stats}>
      {STATS.map(({ key, label, color, emoji }) => {
        const value = stats[key]
        return <div key={key} className={styles.statRow}>
          <div className={styles.statHeader}>
            <span aria-hidden="true">{emoji}</span><span className={styles.statLabel}>{label}</span>
            {value < 30 && <span className={styles.low}>偏低</span>}
            <span className={styles.statValue}>{value}<small>/100</small></span>
          </div>
          <div className={styles.barTrack} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
            <div className={styles.barFill} style={{ width: `${value}%`, background: value < 30 ? '#C4654C' : color }} />
          </div>
        </div>
      })}
    </div>
  </aside>
}

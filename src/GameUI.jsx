import { useGameStore } from './useGameStore.jsx'
import styles from './GameUI.module.css'

const STATS = [
  { key: 'hunger', label: '飽足', color: '#EF9F27', emoji: '🍗' },
  { key: 'happy',  label: '快樂', color: '#F0A830', emoji: '😊' },
  { key: 'energy', label: '體力', color: '#F5C518', emoji: '⚡' },
  { key: 'clean',  label: '清潔', color: '#9B8AE0', emoji: '✨' },
]

export function GameUI() {
  const { stats, day } = useGameStore()

  const mood = stats.happy > 75 ? { emoji: '😊', text: '開心' }
    : stats.happy > 50 ? { emoji: '🙂', text: '普通' }
    : stats.hunger < 25 ? { emoji: '😿', text: '好餓' }
    : stats.energy < 20 ? { emoji: '😴', text: '想睡' }
    : { emoji: '😐', text: '無聊' }

  return (
    <div className={styles.panel}>

      {/* 名字卡片 */}
      <div className={styles.card}>
        <div className={styles.nameRow}>
          <span className={styles.catName}>小橘</span>
        </div>
        <div className={styles.dayBadge}>
          第 {day} 天 · {day < 7 ? '幼貓' : day < 21 ? '少年貓' : '成貓'}
        </div>
      </div>

      {/* 數值卡片 */}
      <div className={styles.card} 
      // style={{
      //   display: 'flex',
      //   flexDirection: 'column',
      //   gap: 14,
      // }}
      >
        {STATS.map(({ key, label, color, emoji }) => {
          const v = stats[key]
          return (
            <div key={key} className={styles.statRow}>
              <div className={styles.statHeader}>
                <span style={{ fontSize: 16 }}>{emoji}</span>
                <span className={styles.statLabel}>{label}</span>
                <span className={styles.statValue}>{v}/100</span>
              </div>
              <div className={styles.barTrack}>
                <div className={styles.barFill}
                  style={{
                  width: v + '%',
                  background: v < 30 ? '#E24B4A' : color
                }} />
              </div>
            </div>
          )
        })}
      </div>

      {/* 心情卡片 */}
      <div className={styles.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <span style={{ fontSize: 14 }}>❤️</span>
          <span style={{ fontSize: 13, color: '#8A7860' }}>心情</span>
        </div>
        <div className={styles.moodRow}>
          <span className={styles.moodText}>{mood.text}</span>
          <span style={{ fontSize: 32 }}>{mood.emoji}</span>
        </div>
      </div>

    </div>
  )
}
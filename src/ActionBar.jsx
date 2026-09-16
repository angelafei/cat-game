import { useGameStore } from './useGameStore.js'
import { ACTIONS } from './gameState.js'
import styles from './ActionBar.module.css'

export function ActionBar() {
  const { feed, play, groom, sleep, action, isAnimating, log, warning, saveStatus } = useGameStore()
  const isSleeping = action === 'sleep'
  const buttons = [
    { id: 'eat', label: '餵食', activeLabel: '吃點心中', desc: '飽足 +28 · 快樂 +5', short: '飽足 +28', onClick: feed, emoji: '🍗' },
    { id: 'play', label: '玩耍', activeLabel: '玩耍中', desc: '快樂 +22 · 體力 −22', short: '快樂 +22', detail: '快樂 +22、體力 −22、飽足 −12、清潔 −10；需要 22 點體力', onClick: play, emoji: '🧶' },
    { id: 'groom', label: '梳毛', activeLabel: '梳毛中', desc: '清潔 +32 · 快樂 +8', short: '清潔 +32', onClick: groom, emoji: '✨' },
    { id: 'sleep', label: isSleeping ? '叫醒' : '睡覺', desc: isSleeping ? '睡飽了就起床吧' : '每 5 秒體力 +7', short: isSleeping ? '結束休息' : '恢復體力', onClick: sleep, emoji: isSleeping ? '☀️' : '🌙' },
  ]
  return <section className={styles.bar} aria-label="照顧小橘">
    <div className={styles.feedback}>
      <div className={styles.tips} role="status" aria-live="polite"><span aria-hidden="true">{isAnimating ? '🐾' : isSleeping ? '💤' : '💬'}</span> {log}</div>
      <div className={styles.progressSlot}>
        {isAnimating && <div key={action} className={styles.progress} style={{ '--duration': `${ACTIONS[action].duration}ms` }} aria-hidden="true" />}
      </div>
      <p className={styles.warning}>{isAnimating ? '稍等一下，小橘正享受你的陪伴' : isSleeping ? '休息時體力會慢慢恢復，隨時可以叫醒牠' : warning ? `💡 ${warning}` : '選一件小事，陪小橘度過今天'}</p>
    </div>
    <div className={styles.grid}>
      {buttons.map(({ id, label, activeLabel, desc, short, detail, onClick, emoji }) => <button key={id}
        type="button" onClick={onClick} disabled={isAnimating || (isSleeping && id !== 'sleep')}
        data-active={action === id} className={styles.btn} title={detail || desc} aria-label={`${label}：${detail || desc}`}>
        <span className={styles.emoji} aria-hidden="true">{emoji}</span>
        <span className={styles.label}>{isAnimating && action === id ? activeLabel : label}</span>
        <span className={styles.desc}>{desc}</span><span className={styles.shortDesc}>{short}</span>
      </button>)}
    </div>
    <div className={styles.footer}><span>{saveStatus.includes('無法') ? '⚠ ' : '✓ '}{saveStatus}</span><span>切換分頁時暫停消耗</span></div>
  </section>
}

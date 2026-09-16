import { Component, Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import { CatModel } from './CatModel'
import { CombModel } from './CombModel'
import { GameUI } from './GameUI'
import { ActionBar } from './ActionBar'
import { useGameStore } from './useGameStore.js'
import { SnackModel } from './SnackModel'
import { SleepModel } from './SleepModel'
import { PetControls } from './PetControls'
import { RoomRug } from './RoomRug'
import { CAMERA_HOME, RUG_TOP } from './sceneLayout.js'
import styles from './App.module.css'

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <div className={styles.sceneError} role="alert">
      <span>🐱 小橘的房間暫時無法載入</span>
      <p>請確認網路連線，並使用支援 3D 顯示的瀏覽器。</p>
      <button onClick={() => window.location.reload()}>重新載入</button>
    </div>
    return this.props.children
  }
}

function LoadingOverlay() {
  const { progress, active, errors } = useProgress()
  if (!active || errors.length) return null
  return <div className={styles.loadingOverlay} role="status">
    <div className={styles.card}>
      <div className={styles.emoji}>🐱</div>
      <div className={styles.title}>小橘準備中</div>
      <div className={styles.barTrack}><div className={styles.barFill} style={{ width: `${progress}%` }} /></div>
      <div className={styles.percent}>{Math.round(progress)}% · 第一次載入需要一點時間</div>
    </div>
  </div>
}

export default function App() {
  const { action, isAnimating } = useGameStore()
  const [resetRequest, setResetRequest] = useState(0)
  return <main className={styles.outer}>
    <div className={styles.gameContainer}>
      <header className={styles.header}>
        <div><h1>🐾 小橘的日常</h1><p>每天一點陪伴，一起慢慢長大</p></div>
        <details className={styles.help}>
          <summary>怎麼玩 <span aria-hidden="true">?</span></summary>
          <div className={styles.helpCard}>
            <strong>照顧小橘的四件小事</strong>
            <p>🍗 餵食：飽足 +28、快樂 +5。</p>
            <p>🧶 玩耍：快樂 +22，消耗體力 22、飽足 12、清潔 10。</p>
            <p>✨ 梳毛：清潔 +32、快樂 +8。</p>
            <p>🌙 睡覺：每 5 秒恢復 7 點體力，按「叫醒」結束休息。</p>
            <small>動作完成後結算數值，上限 100。進度自動存在此瀏覽器，離線不扣數值。</small>
          </div>
        </details>
      </header>
      <div className={styles.topSection}>
        <GameUI />
        <div className={styles.canvasWrap} aria-label="小橘的 3D 房間">
          <SceneBoundary>
            <Canvas camera={{ position: CAMERA_HOME, fov: 45 }} dpr={[1, 1.5]}
              style={{ position: 'absolute', inset: 0, background: 'transparent', touchAction: 'none' }} gl={{ alpha: true }}
              fallback={<div className={styles.sceneError}>此裝置無法顯示 3D 場景，請使用支援 WebGL 的瀏覽器。</div>}>
              <ambientLight intensity={1.5} />
              <hemisphereLight args={['#fff1db', '#b78d72', 2]} />
              <directionalLight position={[3, 5, 3]} intensity={2} />
              <RoomRug />
              <PetControls action={action} resetRequest={resetRequest}>
                <Suspense fallback={null}>
                  <CatModel action={action} />
                  <group position={[0, RUG_TOP - 0.7, 0]}><SnackModel /><CombModel /></group>
                  <SleepModel />
                </Suspense>
              </PetControls>
            </Canvas>
            <LoadingOverlay />
          </SceneBoundary>
          <button className={styles.resetView} disabled={isAnimating} onClick={() => setResetRequest(value => value + 1)} title="回到小橘的正面視角"><span aria-hidden="true">↺</span> 視角歸位</button>
          <div className={styles.sceneHint}>{action === 'sleep' ? '💤 噓，小橘正在充電' : isAnimating ? '🐾 小橘正在享受你的照顧' : '拖曳看看小橘 · 雙指或滾輪縮放'}</div>
        </div>
      </div>
      <ActionBar />
    </div>
  </main>
}

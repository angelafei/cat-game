import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, useProgress } from '@react-three/drei'
import { CatModel } from './CatModel'
import { CombModel } from './CombModel'
import { GameUI } from './GameUI'
import { ActionBar } from './ActionBar'
import { useGameStore } from './useGameStore.js'
import { SnackModel } from './SnackModel'
import { SleepModel } from './SleepModel'
import { CameraReset } from './CameraReset'
import styles from './App.module.css'

// import { CombDebug, getCombValues } from './CombDebug'
// import { useGLTF } from '@react-three/drei'
// import * as THREE from 'three'

// function SnackDebug() {
//   const { scene } = useGLTF('/sleep.glb')
//   useEffect(() => {
//     const box = new THREE.Box3().setFromObject(scene)
//     const size = box.getSize(new THREE.Vector3())
//     const center = box.getCenter(new THREE.Vector3())
//     console.log('梳子大小:', size)
//     console.log('梳子中心:', center)
//   }, [scene])
//   return null  // 先不顯示，只量大小
// }

// Loading 元件，放在 Canvas 裡面
function LoadingOverlay() {
  const { progress, active } = useProgress()
  if (!active) return null  // 載入完成就消失

  return (
    <div className={styles.loadingOverlay}>
      <div className={styles.card}>
        <div className={styles.emoji}>🐱</div>
        <div className={styles.title}>
          小橘準備中
        </div>
        <div className={styles.barTrack}>
          <div 
            className={styles.barFill}
            style={{ width: `${progress}%`}} 
          />
        </div>
        <div className={styles.percent}>
          {Math.round(progress)}%
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const { action } = useGameStore()
  // const controlsRef = useRef()

  // useEffect(() => {
  //   if (action === 'eat' && controlsRef.current) {
  //     // 重置鏡頭到預設位置
  //     controlsRef.current.reset()
  //   }
  // }, [action])

  return (
    <div className={styles.outer}>
      {/* 遊戲本體：限制寬度 768~1024px */}
      <div className={styles.gameContainer}>
      <LoadingOverlay />
        {/* 上半：3D 場景 + 左側面板 */}
        <div className={styles.topSection}>

          {/* 左側面板（換到左邊了）*/}
          <GameUI />

          <div className={styles.canvasWrap}>
            <Canvas camera={{ position: [0.042, 2.326, 4.045], fov: 45 }} 
              style={{ background: 'transparent', touchAction: 'none' }}
              gl={{ alpha: true }}>
              <ambientLight intensity={1.5} />
              <directionalLight position={[3, 5, 3]} intensity={2} />
              <Environment preset="sunset" />
              
              <Suspense fallback={null}>
                <CatModel action={action} />
                <SnackModel />
                <CombModel />
                <SleepModel />
                {/* <CombDebug /> */}
              </Suspense>

              <CameraReset />
              <OrbitControls
                enablePan={false}
                minDistance={2}
                maxDistance={6}
                target={[0, 1.8, 0]}
                makeDefault  // 加這個讓 reset() 知道預設值是什麼
              />
            </Canvas>
          </div>
      </div>
      {/* 下半：只有 ActionBar */}
      <ActionBar />
      {/* <button
        onClick={() => getCombValues()}
        style={{
          position: 'fixed', bottom: 20, left: 20,
          zIndex: 999, padding: '8px 16px',
          background: 'white', border: '1px solid #ddd',
          borderRadius: 8, cursor: 'pointer'
        }}
      >
        印出梳子數值
      </button> */}
      </div>
    </div>
  )
}
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import { CatModel } from './CatModel'
import { CombModel } from './CombModel'
import { GameUI } from './GameUI'
import { ActionBar } from './ActionBar'
import { useGameStore } from './useGameStore'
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
              <CatModel action={action} />
              <SnackModel />
              <CombModel />
              <SleepModel />
              {/* <CombDebug /> */}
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
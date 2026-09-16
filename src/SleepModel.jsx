import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from './useGameStore.js'
import { RUG_TOP, SLEEP_CENTER_Y } from './sceneLayout.js'

export function SleepModel() {
  const { action } = useGameStore()
  const group = useRef()
  const { scene } = useGLTF('/sleep.glb')

  useEffect(() => {
    if (group.current) {
      group.current.visible = action === 'sleep'
    }
  }, [action])

  // 輕微呼吸動畫，讓睡覺的貓有生氣
  useFrame((state) => {
    if (!group.current || action !== 'sleep') return
    const t = state.clock.elapsedTime
    group.current.scale.y = 1 + Math.sin(t * 1.2) * 0.015  // 細微的呼吸起伏
  })

  return (
    <group position={[0, RUG_TOP, 0]}>
      <group ref={group} visible={false}>
        <primitive object={scene} position={[0, SLEEP_CENTER_Y - RUG_TOP, 0]} />
      </group>
    </group>
  )
}

useGLTF.preload('/sleep.glb')
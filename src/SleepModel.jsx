import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from './useGameStore.jsx'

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
    <group ref={group} visible={false} position={[0, 1.5, 0]}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload('/sleep.glb')
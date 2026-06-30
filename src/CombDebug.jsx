import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from './useGameStore.jsx'
import { useControls } from 'leva'

let currentValues = {}

export function getCombValues() {
  console.log('梳子數值:', currentValues)
  return currentValues
}

export function CombDebug() {
  const group = useRef()
  const { scene } = useGLTF('/comb.glb')

  const values = useControls('梳子調整', {
    posX: { value: 0.8, min: -3, max: 3, step: 0.01 },
    posY: { value: 2.5, min: 0, max: 5, step: 0.01 },
    posZ: { value: 0.8, min: -3, max: 3, step: 0.01 },
    rotX: { value: 0, min: -Math.PI, max: Math.PI, step: 0.01 },
    rotY: { value: 0, min: -Math.PI, max: Math.PI, step: 0.01 },
    rotZ: { value: -0.3, min: -Math.PI, max: Math.PI, step: 0.01 },
    scale: { value: 0.6, min: 0.1, max: 3, step: 0.01 },
  })

  // 移到 useEffect 裡，避免 render 時的 side effect
  useEffect(() => {
    currentValues = values
  }, [values])

  const { posX, posY, posZ, rotX, rotY, rotZ, scale } = values

  return (
    <group
      ref={group}
      position={[posX, posY, posZ]}
      rotation={[rotX, rotY, rotZ]}
      scale={scale}
    >
      <primitive object={scene} />
    </group>
  )
}

export function CombModel() {
  const { action } = useGameStore()
  const group = useRef()
  const { scene } = useGLTF('/comb.glb')
  const progress = useRef(-1)

  // 你調好的基準位置和角度
  const BASE = {
    posX: 0.48, posY: 2.67, posZ: -0.14,
    rotX: -0.23, rotY: -1.58, rotZ: -0.3,
    scale: 0.32
  }

  useEffect(() => {
    if (action === 'groom') {
      progress.current = 0
      if (group.current) {
        group.current.scale.setScalar(0)
        group.current.position.set(BASE.posX, BASE.posY + 0.5, BASE.posZ)
        group.current.rotation.set(BASE.rotX, BASE.rotY, BASE.rotZ)
      }
    }
  }, [action])

  useFrame((_, delta) => {
    if (!group.current) return
    if (progress.current < 0) {
      group.current.visible = false
      return
    }

    group.current.visible = true
    progress.current += delta
    const t = progress.current

    if (t < 0.4) {
      // 從上方縮放進場
      const p = t / 0.4
      group.current.position.set(BASE.posX, BASE.posY + 0.5 * (1 - p), BASE.posZ)
      group.current.rotation.set(BASE.rotX, BASE.rotY, BASE.rotZ)
      group.current.scale.setScalar(BASE.scale * p)

    } else if (t < 2.4) {
      // 往右下方來回梳，共 4 次
      const p = (t - 0.4) / 2.0  // 0 → 1
      const sweep = Math.sin(p * Math.PI * 4)  // -1 → 1 來回

      // 右下方向：x 往右，y 往下
      group.current.position.x = BASE.posX + sweep * 0.4   // 左右各 0.4
      group.current.position.y = BASE.posY - Math.abs(sweep) * 0.2  // 往下壓
      group.current.position.z = BASE.posZ

      // 梳的時候角度微微跟著動
      group.current.rotation.set(
        BASE.rotX - Math.abs(sweep) * 0.1,  // 往下傾
        BASE.rotY,
        BASE.rotZ + sweep * 0.1             // 左右微轉
      )
      group.current.scale.setScalar(BASE.scale)

    } else if (t < 2.8) {
      // 縮小往上離開
      const p = (t - 2.4) / 0.4
      group.current.position.y = BASE.posY + p * 0.8
      group.current.rotation.set(BASE.rotX, BASE.rotY, BASE.rotZ)
      group.current.scale.setScalar(BASE.scale * (1 - p))

    } else {
      group.current.visible = false
      progress.current = -1
    }
  })

  return (
    <group ref={group} visible={false}>
      <primitive object={scene} />
    </group>
  )
}

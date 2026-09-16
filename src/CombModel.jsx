import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from './useGameStore.js'

  // 你調好的基準位置和角度
  const BASE = {
    posX: 0.48, posY: 1.67, posZ: -0.14,
    rotX: -0.23, rotY: -1.58, rotZ: -0.3,
    scale: 0.32
  }


export function CombModel() {
  const { action } = useGameStore()
  const group = useRef()
  const { scene } = useGLTF('/comb.glb')
  const progress = useRef(-1)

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
      // 從上到下來回梳，共 4 次
      const p = (t - 0.4) / 2.0
      const sweep = Math.sin(p * Math.PI * 4)  // -1 → 1 來回

      // 只動 y 軸，從上往下梳
      group.current.position.x = BASE.posX
      group.current.position.y = BASE.posY + sweep * 0.3  // 上下各 0.3
      group.current.position.z = BASE.posZ

      // 梳的時候 x 角度微微跟著動
      group.current.rotation.set(
        BASE.rotX + sweep * 0.1,  // 上下傾
        BASE.rotY,
        BASE.rotZ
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

useGLTF.preload('/comb.glb')
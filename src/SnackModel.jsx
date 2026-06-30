import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from './useGameStore.jsx'

export function SnackModel() {
  const { action } = useGameStore()
  const group = useRef()
  const { scene } = useGLTF('/snack.glb')
  const progress = useRef(-1)  // -1 代表動畫未啟動

  useEffect(() => {
    if (action === 'eat') {
        progress.current = 0
        if (group.current) {
        group.current.scale.setScalar(0)
        group.current.position.set(4, 1, 0)  // 從右側出發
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

    if (t < 1.2) {
  const p = t / 1.2
  // x 從右邊 4 飛到左邊 -0.5
  group.current.position.x = 4 * (1 - p) + (0) * p
  // y 拋物線飛到嘴巴高度
  group.current.position.y = 1 * (1 - p) + 1.2 * p + Math.sin(p * Math.PI) * 0.5
  group.current.position.z = 0.8
  group.current.rotation.z = p * Math.PI * 2
  group.current.rotation.y = p * Math.PI
  group.current.scale.setScalar(p * 0.4)

} else if (t < 1.5) {
  const p = (t - 1.2) / 0.3
  group.current.position.set(0, 1.2, 0.8)  // 停在嘴巴位置
  group.current.rotation.z = Math.sin(p * Math.PI * 4) * 0.15
  group.current.scale.setScalar(0.4)

} else if (t < 2.0) {
  const p = (t - 1.5) / 0.5
  group.current.scale.setScalar(0.4 * (1 - p))
  group.current.position.y = 1.2 + p * 0.4

} else {
  group.current.visible = false
  progress.current = -1
}
    })

    return (
    <group ref={group} visible={false}>
        <primitive object={scene} />   {/* scale 完全拿掉 */}
    </group>
    )
}

useGLTF.preload('/snack.glb')
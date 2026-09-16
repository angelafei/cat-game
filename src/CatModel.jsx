import { useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { CAT_CENTER_Y, CAT_SCALE } from './sceneLayout.js'

export function CatModel({ action }) {
  const group = useRef()
  const { scene } = useGLTF('/cat.glb')

  useFrame((state) => {
    if (!group.current) return
    //  console.log('目前 action:', action)  // 加這行確認值有沒有變

    // 睡覺時隱藏原本的貓咪
    group.current.visible = action !== 'sleep'

    if (action === 'sleep') return  // 睡覺時不用跑其他動畫

    const t = state.clock.elapsedTime
    group.current.scale.y = 1
    group.current.rotation.x = 0

    // 每個動作對應不同的程式動畫
    if (action === 'play') {
      group.current.rotation.z = Math.sin(t * 6) * 0.15    // 左右搖擺
      group.current.position.y = Math.abs(Math.sin(t * 5)) * 0.15  // 跳動
    } else if (action === 'eat') {
      group.current.rotation.z = 0
      group.current.rotation.x = Math.sin(t * 4) * 0.08   // 點頭
      group.current.position.y = 0
    } else if (action === 'groom') {
      group.current.rotation.z = Math.sin(t * 2) * 0.05   // 輕微晃動
      group.current.rotation.x = 0
      group.current.position.y = 0
    } else {
      // idle：輕微呼吸起伏
      group.current.rotation.z = 0
      group.current.rotation.x = 0
      group.current.position.y = 0
      group.current.scale.y = 1 + Math.sin(t * 1.5) * 0.004
    }
  })

  return (
    <group position={[0, CAT_CENTER_Y - CAT_SCALE, 0]}>
    <group ref={group}>
        <primitive
            object={scene}
            scale={CAT_SCALE}                // 你的模型大小剛好，不需要縮放
            position={[0, CAT_SCALE, 0]}  // 往下移一點，讓貓咪站在格線上
        />
    </group>
    </group>
  )
}

useGLTF.preload('/cat.glb')
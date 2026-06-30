// import { useEffect, useRef } from 'react'
// import { useThree } from '@react-three/fiber'
// import { useGameStore } from './useGameStore.jsx'

// export function CameraReset() {
//   const { action } = useGameStore()
//   const { camera, gl } = useThree()
//   const controls = useRef(null)

//   // 取得 OrbitControls 實例
//   useThree(({ controls: c }) => {
//     controls.current = c
//   })

//   // 滑鼠放開時 log 當前狀態
//   useEffect(() => {
//     const handleMouseUp = () => {
//       if (!controls.current) return
//       console.log('📷 camera.position:', {
//         x: camera.position.x.toFixed(3),
//         y: camera.position.y.toFixed(3),
//         z: camera.position.z.toFixed(3),
//       })
//       console.log('🎯 controls.target:', {
//         x: controls.current.target.x.toFixed(3),
//         y: controls.current.target.y.toFixed(3),
//         z: controls.current.target.z.toFixed(3),
//       })
//     }

//     gl.domElement.addEventListener('mouseup', handleMouseUp)
//     return () => gl.domElement.removeEventListener('mouseup', handleMouseUp)
//   }, [camera, gl])

//   useEffect(() => {
//     if ((action === 'eat') && controls.current) {
//         camera.position.set(0.042, 2.326, 4.045)
//         controls.current.target.set(0, 1.8, 0)
//         controls.current.update()
//     } else if (action === 'groom') {
//         camera.position.set(3.029, 4.424, -0.764)
//         controls.current.target.set(0, 1.8, 0)
//         controls.current.update()
//     } else if (action === 'idle') {
//       // 梳毛結束回到 idle 時，重置回預設鏡頭
//       camera.position.set(0, 1, 4)
//       controls.current.target.set(0, 1.8, 0)
//       controls.current.update()
//     }
//   }, [action, camera])

//   return null
// }

import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { useGameStore } from './useGameStore.jsx'

export function CameraReset() {
  const { action } = useGameStore()
  const { camera } = useThree()
  const controls = useRef(null)

  useThree(({ controls: c }) => {
    controls.current = c
  })

  useEffect(() => {
    if (!controls.current) return

    if (action === 'eat' || action === 'play' || action === 'sleep' || action === 'idle') {
      camera.position.set(0.042, 2.326, 4.045)
      controls.current.target.set(0, 1.8, 0)
      controls.current.update()

    } else if (action === 'groom') {
      // 切換到俯視角
      camera.position.set(3.029, 4.424, -0.764)
      controls.current.target.set(0, 1.8, 0)
      controls.current.update()

    }
  }, [action, camera])

  useEffect(() => {
    const handleMouseUp = () => {
      if (!controls.current) return
      console.log('📷 camera.position:', {
        x: camera.position.x.toFixed(3),
        y: camera.position.y.toFixed(3),
        z: camera.position.z.toFixed(3),
      })
      console.log('🎯 controls.target:', {
        x: controls.current.target.x.toFixed(3),
        y: controls.current.target.y.toFixed(3),
        z: controls.current.target.z.toFixed(3),
      })
    }
    const { gl } = controls.current ?? {}
    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [camera])

  return null
}

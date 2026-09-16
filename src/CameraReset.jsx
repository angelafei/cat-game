import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { useGameStore } from './useGameStore.js'
import { CAMERA_HOME, CAMERA_TARGET, CAMERA_GROOM } from './sceneLayout.js'

export function CameraReset({ resetRequest }) {
  const { action } = useGameStore()
  const camera = useThree(state => state.camera)
  const controls = useThree(state => state.controls)
  useEffect(() => {
    if (!controls) return
    camera.position.set(...(action === 'groom' ? CAMERA_GROOM : CAMERA_HOME))
    controls.target.set(...CAMERA_TARGET)
    controls.update()
  }, [action, camera, controls, resetRequest])
  return null
}

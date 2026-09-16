import { useEffect, useMemo, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from 'three'
import { CAMERA_TARGET, RUG_TOP } from './sceneLayout.js'

// Orbit a control-only camera, then apply its rotation and zoom to the pet.
// The rendering camera and room never move, so the rug stays glued to the floor.
export function PetControls({ action, resetRequest, children }) {
  const group = useRef()
  const controls = useRef()
  const camera = useThree(state => state.camera)
  const orbitCamera = useMemo(() => {
    const proxy = new PerspectiveCamera()
    proxy.position.set(0, 0, 5)
    proxy.lookAt(0, 0, 0)
    return proxy
  }, [])

  useEffect(() => {
    camera.lookAt(...CAMERA_TARGET)
    camera.updateMatrixWorld()
  }, [camera])

  useEffect(() => {
    orbitCamera.position.set(...(action === 'groom' ? [4.6, 1.5, -1.25] : [0, 0, 5]))
    orbitCamera.lookAt(0, 0, 0)
    controls.current?.update()
  }, [action, resetRequest, orbitCamera])

  useFrame(() => {
    if (!group.current) return
    group.current.quaternion.copy(orbitCamera.quaternion).invert()
    group.current.scale.setScalar(5 / orbitCamera.position.length())
  })

  return <>
    <group position={[0, RUG_TOP, 0]}>
      <group ref={group}><group position={[0, -RUG_TOP, 0]}>{children}</group></group>
    </group>
    <OrbitControls ref={controls} camera={orbitCamera} target={[0, 0, 0]}
      enablePan={false} enableDamping={false} enabled={action === 'idle' || action === 'sleep'}
      minDistance={2.8} maxDistance={7.5} minPolarAngle={0.25} maxPolarAngle={Math.PI - 0.25} />
  </>
}

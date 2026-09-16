import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useControls, button } from 'leva'

let currentValues = {}

function getCombValues() {
  console.log('梳子數值:', currentValues)
  return currentValues
}

export function CombDebug() {
  const group = useRef()
  const { scene } = useGLTF('/comb.glb')

  const values = useControls('梳子調整', {
    '印出數值': button(getCombValues),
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

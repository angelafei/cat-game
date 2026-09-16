import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { RUG_TOP } from './sceneLayout.js'

function createWeave() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 768
  const context = canvas.getContext('2d')
  context.fillStyle = '#d9bb93'
  context.fillRect(0, 0, 768, 768)
  // Braided concentric threads: procedural texture, no additional download.
  for (let radius = 6; radius < 384; radius += 9) {
    context.strokeStyle = '#baa080'
    context.lineWidth = 2
    context.beginPath()
    context.arc(384, 384, radius - 4, 0, Math.PI * 2)
    context.stroke()
    const count = Math.max(8, Math.ceil(radius * Math.PI * 2 / 10))
    const step = Math.PI * 2 / count
    for (let stitch = 0; stitch < count; stitch++) {
      const angle = stitch * step
      context.lineCap = 'round'
      context.strokeStyle = stitch % 3 === 0 ? '#ead6b6' : '#ddc6a1'
      context.lineWidth = 4.2
      context.beginPath()
      context.moveTo(384 + Math.cos(angle - step * .3) * (radius - 2.5), 384 + Math.sin(angle - step * .3) * (radius - 2.5))
      context.lineTo(384 + Math.cos(angle + step * .3) * (radius + 2.5), 384 + Math.sin(angle + step * .3) * (radius + 2.5))
      context.stroke()
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function createContactShade() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(64, 64, 8, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(71,43,19,.28)')
  gradient.addColorStop(1, 'rgba(71,43,19,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 128)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function RoomRug() {
  const weave = useMemo(() => createWeave(), [])
  const shade = useMemo(() => createContactShade(), [])
  useEffect(() => () => { weave.dispose(); shade.dispose() }, [weave, shade])
  return <group position={[0, RUG_TOP, 0]}>
    <mesh position={[0, -.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.35, 3.35]} />
      <meshBasicMaterial map={shade} transparent depthWrite={false} />
    </mesh>
    <mesh position={[0, -.007, 0]}>
      <cylinderGeometry args={[1.38, 1.38, .014, 96]} />
      <meshStandardMaterial color="#b89a73" roughness={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.38, 96]} />
      <meshBasicMaterial map={weave} toneMapped={false} />
    </mesh>
    <mesh position={[0, .004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.35, 1.05]} />
      <meshBasicMaterial map={shade} transparent depthWrite={false} />
    </mesh>
  </group>
}

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, Environment } from '@react-three/drei'
import { ELEMENT_COLORS, ELEMENT_RADII } from '../data/molecules'
import * as THREE from 'three'

function Atom({ element, position, index }) {
  const meshRef = useRef()
  const color = ELEMENT_COLORS[element] || '#CCCCCC'
  const radius = (ELEMENT_RADII[element] || 0.35) * 0.8

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 2 + index) * 0.0005
    }
  })

  return (
    <group position={position}>
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial
          color={color}
          roughness={0.2}
          metalness={0.3}
          emissive={color}
          emissiveIntensity={0.05}
        />
      </mesh>
      <Text
        position={[0, radius + 0.2, 0]}
        fontSize={0.2}
        color="#94a3b8"
        anchorX="center"
        anchorY="bottom"
        font="https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hjQ.woff2"
      >
        {element}
      </Text>
    </group>
  )
}

function Bond({ start, end, order }) {
  const direction = new THREE.Vector3(...end).sub(new THREE.Vector3(...start))
  const center = new THREE.Vector3(...start).add(direction.clone().multiplyScalar(0.5))
  const length = direction.length()

  const quaternion = useMemo(() => {
    const q = new THREE.Quaternion()
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize())
    return q
  }, [start, end])

  const offsets = order === 1 ? [0] : order === 2 ? [-0.06, 0.06] : [-0.08, 0, 0.08]

  return (
    <group position={center} quaternion={quaternion}>
      {offsets.map((offset, i) => (
        <mesh key={i} position={[offset, 0, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, length * 0.85, 8]} />
          <meshStandardMaterial
            color="#64748b"
            roughness={0.4}
            metalness={0.2}
          />
        </mesh>
      ))}
    </group>
  )
}

function MoleculeGroup({ molecule }) {
  const groupRef = useRef()

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.15
    }
  })

  if (!molecule) return null

  return (
    <group ref={groupRef}>
      {molecule.atoms.map((atom, i) => (
        <Atom
          key={`atom-${i}`}
          element={atom.element}
          position={atom.position}
          index={i}
        />
      ))}
      {molecule.bonds.map((bond, i) => (
        <Bond
          key={`bond-${i}`}
          start={molecule.atoms[bond.from].position}
          end={molecule.atoms[bond.to].position}
          order={bond.order}
        />
      ))}
    </group>
  )
}

export default function MoleculeViewer({ molecule, height = '100%' }) {
  return (
    <div style={{ width: '100%', height, background: '#060a14', borderRadius: '16px', overflow: 'hidden' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        shadows
      >
        <color attach="background" args={['#060a14']} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} castShadow />
        <directionalLight position={[-3, -3, -3]} intensity={0.3} />
        <pointLight position={[0, 0, 3]} intensity={0.5} color="#6366f1" />
        <MoleculeGroup molecule={molecule} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={false}
          minDistance={2}
          maxDistance={15}
        />
        <gridHelper args={[10, 10, '#1e293b', '#0f172a']} position={[0, -2, 0]} />
      </Canvas>
    </div>
  )
}

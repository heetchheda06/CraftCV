import { Component, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

interface FloatingRigProps {
  pointerX: number;
  pointerY: number;
  darkMode: boolean;
}

function FloatingGlassShapes({ pointerX, pointerY, darkMode }: FloatingRigProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const targetRotY = pointerX * 0.25;
    const targetRotX = -pointerY * 0.18;
    g.rotation.y += (targetRotY - g.rotation.y) * Math.min(1, delta * 3.5);
    g.rotation.x += (targetRotX - g.rotation.x) * Math.min(1, delta * 3.5);
  });

  const torusColor = darkMode ? '#818cf8' : '#6366f1';
  const sphereColor = darkMode ? '#e879f9' : '#c084fc';
  const cubeColor = darkMode ? '#38bdf8' : '#60a5fa';

  return (
    <group ref={groupRef}>
      <Float speed={1.4} rotationIntensity={0.45} floatIntensity={0.7}>
        <mesh position={[-2.1, 1.35, -1.2]} rotation={[0.5, 0.4, 0.2]}>
          <torusGeometry args={[0.52, 0.17, 24, 48]} />
          <meshPhysicalMaterial
            color={torusColor}
            roughness={0.15}
            metalness={0.08}
            transmission={0.65}
            transparent
            opacity={0.78}
            ior={1.35}
          />
        </mesh>
      </Float>

      <Float speed={1.7} rotationIntensity={0.35} floatIntensity={0.85}>
        <mesh position={[2.25, -0.95, -1.5]}>
          <sphereGeometry args={[0.56, 32, 32]} />
          <meshPhysicalMaterial
            color={sphereColor}
            roughness={0.12}
            metalness={0.05}
            transmission={0.7}
            transparent
            opacity={0.72}
            ior={1.3}
          />
        </mesh>
      </Float>

      <Float speed={1.25} rotationIntensity={0.5} floatIntensity={0.65}>
        <RoundedBox
          args={[0.72, 0.72, 0.72]}
          radius={0.16}
          smoothness={4}
          position={[2.0, 1.45, -2.0]}
          rotation={[0.4, 0.6, 0.2]}
        >
          <meshPhysicalMaterial
            color={cubeColor}
            roughness={0.18}
            metalness={0.06}
            transmission={0.68}
            transparent
            opacity={0.7}
            ior={1.32}
          />
        </RoundedBox>
      </Float>

      <Float speed={1.55} rotationIntensity={0.4} floatIntensity={0.55}>
        <RoundedBox
          args={[0.54, 0.54, 0.54]}
          radius={0.14}
          smoothness={4}
          position={[-2.1, -1.35, -1.8]}
          rotation={[0.3, -0.5, 0.4]}
        >
          <meshPhysicalMaterial
            color={torusColor}
            roughness={0.2}
            metalness={0.08}
            transmission={0.65}
            transparent
            opacity={0.65}
          />
        </RoundedBox>
      </Float>
    </group>
  );
}

interface Hero3DSceneProps {
  active: boolean;
  pointerX: number;
  pointerY: number;
  darkMode: boolean;
}

export default function Hero3DScene({
  active,
  pointerX,
  pointerY,
  darkMode,
}: Hero3DSceneProps) {
  return (
    <WebGLErrorBoundary>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5.2], fov: 42 }}
          frameloop={active ? 'always' : 'never'}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[4, 5, 5]} intensity={1.6} color="#ffffff" />
          <directionalLight position={[-4, -3, 2]} intensity={0.8} color="#a855f7" />
          <FloatingGlassShapes
            pointerX={pointerX}
            pointerY={pointerY}
            darkMode={darkMode}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}

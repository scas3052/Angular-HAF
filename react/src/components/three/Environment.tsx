import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface EnvironmentProps {
  intensity?: number;
  dim?: boolean;
}

/** Procedural studio reflections plus a warm key light and a cool rim light. */
export function Environment({ intensity = 0.7, dim = false }: EnvironmentProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    invalidate();
    return () => {
      scene.environment = null;
      target.dispose();
      room.dispose();
      generator.dispose();
    };
  }, [gl, scene, intensity, invalidate]);

  return (
    <>
      <ambientLight intensity={dim ? 0.12 : 0.35} />
      <directionalLight position={[4, 6, 5]} intensity={dim ? 0.5 : 2.1} color="#ffe3a3" />
      <pointLight position={[-5, -1, 3]} intensity={dim ? 6 : 26} distance={20} color="#6d7cff" />
    </>
  );
}

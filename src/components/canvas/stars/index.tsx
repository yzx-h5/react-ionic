import { useState, useRef, Suspense } from "react";
import { random } from "maath";
import { TypedArray } from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, Preload } from "@react-three/drei";
import * as THREE from "three";

const Stars = (props: any) => {
  const ref = useRef<any>();
  const [sphere] = useState<TypedArray>(() =>
    random.inSphere(new Float32Array(5100), { radius: 1.5 })
  );

  const speeds = useRef<Float32Array>(
    Float32Array.from({ length: sphere.length / 3 }, () => Math.random() * 0.0002 + 0.0003)
  );

  useFrame((_state, delta) => {
    if (ref.current) {
      const positions = ref.current.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] -= speeds.current[i / 3] * delta * 60;
        positions[i] += Math.sin(positions[i + 1] * Math.PI) * 0.0005;
        if (positions[i + 1] < -1.5) {
          positions[i] = Math.random() * 3 - 1.5;
          positions[i + 1] = 1.5;
          positions[i + 2] = Math.random() * 3 - 1.5;
        }
      }
      ref.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group>
      <Points ref={ ref } positions={ sphere } stride={ 3 } frustumCulled { ...props }>
        <PointMaterial
          transparent
          color="#ffffff"
          opacity={ 0.5 }
          size={ 0.002 }
          sizeAttenuation={ true }
          depthWrite={ false }
          blending={ THREE.AdditiveBlending }
        />
      </Points>
    </group>
  );
};

const StarsCanvas = () => {
  return (
    <div className="absolute inset-0 z-[-1] h-auto w-full">
      <Canvas camera={ { position: [0, 0, 1] } }>
        <Suspense fallback={ null }>
          <Stars />
        </Suspense>
        <Preload all />
      </Canvas>
    </div>
  );
};

export default StarsCanvas;

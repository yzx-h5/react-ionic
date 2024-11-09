import { useState, useRef, Suspense } from "react";
import { random } from "maath";
import { TypedArray } from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, Preload } from "@react-three/drei";

const Stars = (props: any) => {
  const ref = useRef<any>();
  const [sphere] = useState<TypedArray>(() =>
    random.inSphere(new Float32Array(5001), { radius: 1.2 })
  );

  useFrame((_state, delta) => {
    if (ref.current) {
      const positions = ref.current.geometry.attributes.position.array;
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] -= delta * 0.1;
        if (positions[i] < -1.2) {
          positions[i] = 1.2;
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
          opacity={ 0.9 }
          size={ 0.004 }
          sizeAttenuation={ true }
          depthWrite={ false }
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

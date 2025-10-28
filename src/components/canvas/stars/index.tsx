import { useState, useRef, Suspense, useEffect } from "react";
import { random } from "maath";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, Preload } from "@react-three/drei";
import * as THREE from "three";

const Stars = (props: any) => {
  const ref = useRef<any>();
  const glowRef = useRef<any>();
  const [sphere] = useState<Float32Array>(() =>
    random.inSphere(new Float32Array(3000), { radius: 1.5 }) as Float32Array
  );

  const speeds = useRef<Float32Array>(
    Float32Array.from({ length: sphere.length / 3 }, () => Math.random() * 0.0002 + 0.0003)
  );

  const gravity = 0.00006;
  const maxSpeed = 0.002;

  // 初始化每个点的基础 z 值与随机相位，用于“闪耀”脉动
  const baseZ = useRef<Float32Array>(new Float32Array(sphere.length / 3));
  for (let i = 0, j = 0; i < sphere.length; i += 3, j++) {
    baseZ.current[j] = sphere[i + 2];
  }
  const phases = useRef<Float32Array>(
    Float32Array.from({ length: sphere.length / 3 }, () => Math.random() * Math.PI * 2)
  );

  const raycaster = useRef(new THREE.Raycaster());
  const planeZ0 = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));
  const mouseWorld = useRef<THREE.Vector3 | null>(new THREE.Vector3());

  const repelRadius = 0.25;
  const repelStrength = 0.015;
  const twinkleFreq = 1.2;
  const twinkleAmpZ = 0.045;

  useFrame((_state, delta) => {
    raycaster.current.setFromCamera(_state.mouse, _state.camera);
    const target = new THREE.Vector3();
    raycaster.current.ray.intersectPlane(planeZ0.current, target);
    if (!mouseWorld.current) mouseWorld.current = target.clone();
    const smoothing = 1 - Math.exp(-_state.clock.getDelta() * 12);
    mouseWorld.current.lerp(target, smoothing);

    if (ref.current) {
      const positions = ref.current.geometry.attributes.position.array as Float32Array;
      const elapsed = _state.clock.elapsedTime;
      // 钳制 delta，避免浏览器卡顿造成的帧间跳跃
      const deltaFactor = Math.min(_state.clock.getDelta(), 1 / 60) * 60;
      for (let i = 0; i < positions.length; i += 3) {
        const idx = i / 3;
        // 竖直方向加速度（重力）
        speeds.current[idx] = Math.min(maxSpeed, speeds.current[idx] + gravity * deltaFactor);
        positions[i + 1] -= speeds.current[idx] * deltaFactor;
        // 横向摆动：将部分依赖高度的摆动替换为时间驱动的连续曲线，降低抖动
        const swayTime = Math.sin(elapsed * 0.6 + idx * 0.5) * 0.00025;
        const swayHeight = Math.sin((positions[i + 1] + idx * 0.01) * Math.PI * 2) * 0.00045;
        positions[i] += swayTime + swayHeight;
        // z 轴脉动，制造“闪耀”感
        positions[i + 2] = baseZ.current[idx] + Math.sin(elapsed * twinkleFreq + phases.current[idx]) * twinkleAmpZ;

        // 鼠标驱散：在一定半径内施加径向斥力（保持整体下落感，y 轴略减）
        if (mouseWorld.current) {
          const dx = positions[i] - mouseWorld.current.x;
          const dy = positions[i + 1] - mouseWorld.current.y;
          const distSq = dx * dx + dy * dy;
          const r2 = repelRadius * repelRadius;
          if (distSq < r2 && distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / repelRadius) * repelStrength * deltaFactor;
            const inv = 1 / dist;
            positions[i] += dx * inv * force;
            positions[i + 1] += dy * inv * force * 0.8;
          }
        }
        if (positions[i + 1] < -1.5) {
          positions[i] = Math.random() * 3 - 1.5;
          positions[i + 1] = 1.5;
          positions[i + 2] = Math.random() * 3 - 1.5;
          // 重置初始速度以形成星光般的持续下拉
          speeds.current[idx] = Math.random() * 0.0002 + 0.0003;
          baseZ.current[idx] = positions[i + 2];
          phases.current[idx] = Math.random() * Math.PI * 2;
        }
      }
      ref.current.geometry.attributes.position.needsUpdate = true;
      if (glowRef.current) {
        glowRef.current.geometry.attributes.position.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      {/* 主星点层 */}
      <Points ref={ ref } positions={ sphere } stride={ 3 } frustumCulled { ...props }>
        <PointMaterial
          transparent
          color="#ffffff"
          opacity={ 0.85 }
          size={ 0.003 }
          sizeAttenuation={ true }
          depthWrite={ false }
          blending={ THREE.AdditiveBlending }
        />
      </Points>
      {/* 光晕层：更大更淡，形成发光效果 */}
      <Points ref={ glowRef } positions={ sphere } stride={ 3 } frustumCulled>
        <PointMaterial
          transparent
          color="#ffffff"
          opacity={ 0.18 }
          size={ 0.006 }
          sizeAttenuation={ true }
          depthWrite={ false }
          blending={ THREE.AdditiveBlending }
        />
      </Points>
    </group>
  );
};

const StarsCanvas = () => {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShouldRender(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  // 如果还未到加载时间，显示简单的背景
  if (!shouldRender) {
    return (
      <div 
        className="absolute inset-0 z-[-1] h-auto w-full"
        style={{
          background: 'linear-gradient(180deg, #000000 0%, #0a0a0a 50%, #1a1a2e 100%)',
        }}
      />
    );
  }

  return (
    <div className="absolute inset-0 z-[-1] h-auto w-full">
      <Canvas 
        camera={ { position: [0, 0, 1] } }
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
      >
        <Suspense fallback={ null }>
          <Stars />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default StarsCanvas;

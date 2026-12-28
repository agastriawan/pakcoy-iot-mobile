import { Component, type ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface ChiliScene3DProps {
  soilAuto: number;
  pumpOn: boolean;
  prediction: number;
  tankOk: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function WaterParticles({ active }: { active: boolean }) {
  const count = 22;
  const groupRef = useRef<THREE.Group>(null);
  const drops = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: 0.16 + Math.cos(i * 1.4) * 0.08,
        z: 0.04 + Math.sin(i * 1.7) * 0.08,
        speed: 1.6 + (i % 5) * 0.25,
        offset: (i / count) * 1.1,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current || !active) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const d = drops[idx];
      const phase = (t * d.speed + d.offset) % 1;
      child.position.y = 0.78 - phase * 0.42;
      const s = phase > 0.86 ? 1.3 : 0.9;
      child.scale.set(s, 1.5, s);
    });
  });

  if (!active) return null;
  return (
    <group ref={groupRef}>
      {drops.map((d, i) => (
        <mesh key={i} position={[d.x, 0.78, d.z]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#38BDF8"
            emissiveIntensity={0.45}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Realistic Capacitive Soil Moisture Sensor v2.0 inserted into the pot soil */
function CapacitiveSoilSensor({ soilAuto }: { soilAuto: number }) {
  const ledColor = soilAuto < 60 ? '#F59E0B' : '#22C55E';

  const cableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.36, 0),
      new THREE.Vector3(0.06, 0.46, -0.04),
      new THREE.Vector3(0.22, 0.38, -0.14),
      new THREE.Vector3(0.32, 0.12, -0.22),
      new THREE.Vector3(0.34, -0.35, -0.24),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.011, 8, false);
  }, []);

  return (
    <group position={[-0.36, 0.34, 0.2]} rotation={[0.08, 0.45, -0.06]}>
      {/* Main Black Matte PCB Blade */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.14, 0.46, 0.014]} />
        <meshStandardMaterial color="#181A1B" roughness={0.55} metalness={0.15} />
      </mesh>
      {/* Pointed Tip at Bottom (submerged in soil) */}
      <mesh position={[0, -0.15, 0]} rotation={[0, 0, Math.PI]} castShadow>
        <coneGeometry args={[0.07, 0.06, 4]} />
        <meshStandardMaterial color="#181A1B" roughness={0.55} />
      </mesh>

      {/* Gold Capacitive Trace Lines */}
      <mesh position={[-0.036, 0.02, 0.008]}>
        <boxGeometry args={[0.016, 0.25, 0.003]} />
        <meshStandardMaterial color="#E5B94C" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0.036, 0.02, 0.008]}>
        <boxGeometry args={[0.016, 0.25, 0.003]} />
        <meshStandardMaterial color="#E5B94C" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.02, 0.008]}>
        <boxGeometry args={[0.032, 0.24, 0.003]} />
        <meshStandardMaterial color="#2C3034" roughness={0.5} />
      </mesh>

      {/* White Silkscreen Threshold Line */}
      <mesh position={[0, 0.17, 0.008]}>
        <boxGeometry args={[0.12, 0.008, 0.002]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.7} />
      </mesh>

      {/* Upper Electronics Housing */}
      <mesh position={[0, 0.24, 0.012]} castShadow>
        <boxGeometry args={[0.045, 0.045, 0.014]} />
        <meshStandardMaterial color="#111111" roughness={0.4} />
      </mesh>
      <mesh position={[-0.042, 0.23, 0.011]}>
        <boxGeometry args={[0.02, 0.014, 0.01]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Status LED */}
      <mesh position={[0.045, 0.24, 0.011]}>
        <boxGeometry args={[0.014, 0.014, 0.008]} />
        <meshStandardMaterial color={ledColor} emissive={ledColor} emissiveIntensity={1.2} />
      </mesh>

      {/* 3-Pin JST White Connector at Top */}
      <mesh position={[0, 0.33, 0.004]} castShadow>
        <boxGeometry args={[0.075, 0.045, 0.036]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.4} />
      </mesh>

      {/* Smooth 3-Wire Cable */}
      <mesh geometry={cableGeo} castShadow>
        <meshStandardMaterial color="#27272A" roughness={0.75} />
      </mesh>
    </group>
  );
}

/** Smooth Irrigation Tube + Dripper Nozzle + DHT22 Sensor mounted on Pot Rim */
function IrrigationAndDhtRig({ pumpOn }: { pumpOn: boolean }) {
  const tubeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.68, -0.35, -0.18),
      new THREE.Vector3(0.68, 0.25, -0.1),
      new THREE.Vector3(0.62, 0.56, 0.0),
      new THREE.Vector3(0.45, 0.78, 0.03),
      new THREE.Vector3(0.24, 0.85, 0.04),
      new THREE.Vector3(0.16, 0.8, 0.04),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.018, 10, false);
  }, []);

  return (
    <group>
      {/* Rim Clip Holder */}
      <mesh position={[0.62, 0.44, 0]} castShadow>
        <boxGeometry args={[0.08, 0.1, 0.09]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>

      {/* Smooth Continuous Drip Tubing */}
      <mesh geometry={tubeGeo} castShadow>
        <meshStandardMaterial color="#1E293B" roughness={0.6} />
      </mesh>

      {/* Dripper Nozzle */}
      <mesh position={[0.16, 0.78, 0.04]} castShadow>
        <coneGeometry args={[0.03, 0.07, 14]} />
        <meshStandardMaterial
          color={pumpOn ? '#38BDF8' : '#65A30D'}
          emissive={pumpOn ? '#38BDF8' : '#000000'}
          emissiveIntensity={0.5}
          roughness={0.35}
        />
      </mesh>

      {/* DHT22 Air Temp/Humidity Sensor clipped onto rim */}
      <group position={[0.56, 0.56, -0.18]} rotation={[0, -0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.1, 0.14, 0.045]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
        </mesh>
        {/* Front Sensor Grille */}
        <mesh position={[0, 0.015, 0.024]}>
          <boxGeometry args={[0.068, 0.078, 0.004]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.6} />
        </mesh>
        {/* 4 Metal Pins */}
        {[-0.027, -0.009, 0.009, 0.027].map((x, idx) => (
          <mesh key={idx} position={[x, -0.085, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.04, 6]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Realistic Chili Pepper Plant (Cabai) & Hollow Ceramic Pot with Visible Textured Soil */
function ChiliPot({ soilAuto, pumpOn }: { soilAuto: number; pumpOn: boolean }) {
  const plantRef = useRef<THREE.Group>(null);
  const isDry = soilAuto < 45;
  const droop = isDry ? 0.22 : 0;

  // Hollow pot profile using LatheGeometry so soil sits cleanly inside the rim
  const potGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.44),
      new THREE.Vector2(0.46, -0.44),
      new THREE.Vector2(0.64, 0.42),
      new THREE.Vector2(0.68, 0.44),
      new THREE.Vector2(0.68, 0.48),
      new THREE.Vector2(0.61, 0.48),
      new THREE.Vector2(0.58, 0.36),
      new THREE.Vector2(0.0, 0.36),
    ];
    return new THREE.LatheGeometry(pts, 44);
  }, []);

  // Tapered chili pepper profile (hanging downward from calyx)
  const chiliGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, -0.17),
      new THREE.Vector2(0.011, -0.12),
      new THREE.Vector2(0.024, -0.05),
      new THREE.Vector2(0.032, 0.02),
      new THREE.Vector2(0.028, 0.06),
      new THREE.Vector2(0.0, 0.07),
    ];
    return new THREE.LatheGeometry(pts, 18);
  }, []);

  // Soil transitions from dry dusty brown (#9C7A54) to rich dark wet loam (#3B2616)
  const soilColor = useMemo(() => {
    const t = Math.max(0, Math.min(1, soilAuto / 100));
    const c = new THREE.Color('#9C7A54').lerp(new THREE.Color('#3B2616'), t);
    return `#${c.getHexString()}`;
  }, [soilAuto]);

  const granules = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const r = 0.18 + ((i * 37) % 36) / 100;
        const a = i * 2.39996;
        return {
          x: Math.cos(a) * r,
          z: Math.sin(a) * r,
          s: 0.015 + (i % 3) * 0.008,
        };
      }),
    []
  );

  // Branch configurations spreading out from main stem
  const branches = useMemo(
    () => [
      { yaw: 0.3, tilt: 0.45, len: 0.38, chiliColor: '#DC2626', hasFlower: true },
      { yaw: 1.85, tilt: 0.5, len: 0.35, chiliColor: '#EF4444', hasFlower: false },
      { yaw: 3.45, tilt: 0.42, len: 0.4, chiliColor: '#65A30D', hasFlower: true },
      { yaw: 5.0, tilt: 0.48, len: 0.34, chiliColor: '#DC2626', hasFlower: true },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!plantRef.current) return;
    const t = clock.getElapsedTime();
    plantRef.current.rotation.z = Math.sin(t * 1.3) * 0.022;
    plantRef.current.rotation.x = Math.cos(t * 1.0) * 0.016;
  });

  const leafColor = isDry ? '#6E9B3E' : '#3F9A2E';
  const youngLeafColor = isDry ? '#7FB049' : '#58B93C';

  return (
    <group position={[0, -0.15, 0]}>
      {/* Hollow Matte Ceramic Pot */}
      <mesh geometry={potGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#F3F7F1" roughness={0.45} metalness={0.04} />
      </mesh>

      {/* Visible Rich Soil Mound */}
      <mesh position={[0, 0.37, 0]} receiveShadow>
        <cylinderGeometry args={[0.585, 0.56, 0.06, 36]} />
        <meshStandardMaterial color={soilColor} roughness={0.96} />
      </mesh>
      {granules.map((g, i) => (
        <mesh key={i} position={[g.x, 0.4, g.z]} rotation={[i, i * 0.5, 0]}>
          <dodecahedronGeometry args={[g.s, 0]} />
          <meshStandardMaterial color={soilColor} roughness={0.95} />
        </mesh>
      ))}

      {/* Sensors & Dripper */}
      <CapacitiveSoilSensor soilAuto={soilAuto} />
      <IrrigationAndDhtRig pumpOn={pumpOn} />

      {/* Chili Plant (Cabai) */}
      <group ref={plantRef} position={[0, 0.39, 0]}>
        {/* Main Woody Green Stem */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.038, 0.46, 12]} />
          <meshStandardMaterial color="#3B6E28" roughness={0.75} />
        </mesh>

        {/* Upper Central Crown Stem */}
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.024, 0.22, 10]} />
          <meshStandardMaterial color="#4B8B34" roughness={0.65} />
        </mesh>

        {/* 4 Spreading Branches with Leaves, Hanging Chilies & White Blossoms */}
        {branches.map((b, idx) => (
          <group key={idx} position={[0, 0.3 + (idx % 2) * 0.08, 0]} rotation={[0, b.yaw, 0]}>
            <group rotation={[b.tilt + droop * 0.5, 0, 0]}>
              {/* Branch Stem */}
              <mesh position={[0, b.len / 2, 0]} castShadow>
                <cylinderGeometry args={[0.012, 0.018, b.len, 10]} />
                <meshStandardMaterial color="#4B8B34" roughness={0.65} />
              </mesh>

              {/* Pointed Chili Leaves along Branch */}
              {[
                { y: b.len * 0.45, rz: 0.7 + droop, ry: 0.5, s: 1.0 },
                { y: b.len * 0.72, rz: -0.75 - droop, ry: -0.5, s: 0.9 },
                { y: b.len * 0.95, rz: 0.45 + droop, ry: 0.2, s: 0.78 },
              ].map((lf, li) => (
                <group key={li} position={[0, lf.y, 0]} rotation={[0, lf.ry, lf.rz]}>
                  <mesh position={[0, 0.08 * lf.s, 0]} scale={[0.75, 1.45, 0.14]} castShadow>
                    <sphereGeometry args={[0.075 * lf.s, 14, 12]} />
                    <meshStandardMaterial color={li === 2 ? youngLeafColor : leafColor} roughness={0.42} />
                  </mesh>
                </group>
              ))}

              {/* Hanging Chili Pepper Fruit */}
              <group position={[0, b.len * 0.68, 0.04]} rotation={[-b.tilt * 0.8, 0, 0.12]}>
                {/* Green Calyx & Stalk */}
                <mesh position={[0, 0.04, 0]}>
                  <cylinderGeometry args={[0.005, 0.005, 0.05, 6]} />
                  <meshStandardMaterial color="#4D7C0F" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.015, 0]}>
                  <coneGeometry args={[0.025, 0.03, 10]} />
                  <meshStandardMaterial color="#4D7C0F" roughness={0.5} />
                </mesh>
                {/* Glossy Chili Body */}
                <mesh geometry={chiliGeo} position={[0, -0.05, 0]} castShadow>
                  <meshStandardMaterial color={b.chiliColor} roughness={0.22} metalness={0.05} />
                </mesh>
              </group>

              {/* Second Smaller Chili on Opposite Side for Lush Look */}
              {idx % 2 === 0 && (
                <group position={[0.03, b.len * 0.85, -0.03]} rotation={[-b.tilt * 0.7, 0, -0.15]} scale={0.78}>
                  <mesh position={[0, 0.015, 0]}>
                    <coneGeometry args={[0.025, 0.03, 10]} />
                    <meshStandardMaterial color="#4D7C0F" roughness={0.5} />
                  </mesh>
                  <mesh geometry={chiliGeo} position={[0, -0.05, 0]} castShadow>
                    <meshStandardMaterial
                      color={idx === 0 ? '#65A30D' : '#DC2626'}
                      roughness={0.25}
                    />
                  </mesh>
                </group>
              )}

              {/* Small White Chili Blossom */}
              {b.hasFlower && (
                <group position={[0, b.len + 0.02, 0.02]}>
                  {[0, 1, 2, 3, 4].map((p) => (
                    <mesh
                      key={p}
                      position={[Math.cos((p / 5) * Math.PI * 2) * 0.022, 0, Math.sin((p / 5) * Math.PI * 2) * 0.022]}
                      scale={[1, 0.35, 1.3]}
                    >
                      <sphereGeometry args={[0.015, 8, 8]} />
                      <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
                    </mesh>
                  ))}
                  <mesh>
                    <sphereGeometry args={[0.01, 8, 8]} />
                    <meshStandardMaterial color="#FACC15" roughness={0.4} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        ))}

        {/* Top Crown Leaves */}
        {[0, 1.57, 3.14, 4.71].map((ang, i) => (
          <group key={i} position={[0, 0.61, 0]} rotation={[0.45 + droop, ang, 0]}>
            <mesh position={[0, 0.07, 0]} scale={[0.7, 1.4, 0.14]} castShadow>
              <sphereGeometry args={[0.068, 12, 10]} />
              <meshStandardMaterial color={youngLeafColor} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      <WaterParticles active={pumpOn} />
    </group>
  );
}

export function ChiliScene3D({ soilAuto, pumpOn, prediction, tankOk }: ChiliScene3DProps) {
  const fallback = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-3xl bg-[#F4F8F2] p-6 text-center">
      <div className="text-4xl">🌶️</div>
      <p className="mt-2 text-xs font-medium text-[#6F7B6F]">{soilAuto.toFixed(1)}% FC</p>
    </div>
  );

  return (
    <div className="relative h-[245px] w-full select-none">
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [1.65, 1.28, 1.92], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[2.8, 4.5, 3]} intensity={1.2} castShadow />
          <directionalLight position={[-2.5, 2, -2]} intensity={0.45} color="#DCFCE7" />
          <ChiliPot soilAuto={soilAuto} pumpOn={pumpOn} />
          <ContactShadows position={[0, -0.6, 0]} opacity={0.22} scale={3.6} blur={2.4} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 2.1}
            autoRotate={!pumpOn}
            autoRotateSpeed={0.65}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Single Clean Floating Status Badge */}
      <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2">
        <div
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-md transition-colors ${
            pumpOn
              ? 'bg-[#38BDF8] text-white'
              : prediction === 1
                ? 'bg-[#8CE652] text-[#151B15]'
                : 'bg-white/95 text-[#151B15]'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              pumpOn
                ? 'animate-ping bg-white'
                : !tankOk
                  ? 'bg-red-500'
                  : prediction === 1
                    ? 'bg-[#151B15]'
                    : 'bg-[#6BC933]'
            }`}
          />
          {pumpOn ? 'Watering' : prediction === 1 ? 'RF: Water' : 'RF: Optimal'}
        </div>
      </div>
    </div>
  );
}

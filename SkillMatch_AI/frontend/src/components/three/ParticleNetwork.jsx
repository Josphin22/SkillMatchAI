import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Particles = ({ count = 120 }) => {

const pointsRef = useRef();
const linesRef = useRef();

const [positions, velocities] = useMemo(() => {


const pos = new Float32Array(count * 3);
const vel = [];

for (let i = 0; i < count; i++) {

  pos[i * 3] = (Math.random() - 0.5) * 20;
  pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
  pos[i * 3 + 2] = (Math.random() - 0.5) * 10;

  vel.push({
    x: (Math.random() - 0.5) * 0.02,
    y: (Math.random() - 0.5) * 0.02,
    z: (Math.random() - 0.5) * 0.02,
  });

}

return [pos, vel];


}, [count]);

useFrame(() => {


if (!pointsRef.current || !linesRef.current) return;

const positionsArray = pointsRef.current.geometry.attributes.position.array;
const currentPositions = [];

for (let i = 0; i < count; i++) {

  let x = positionsArray[i * 3] + velocities[i].x;
  let y = positionsArray[i * 3 + 1] + velocities[i].y;
  let z = positionsArray[i * 3 + 2] + velocities[i].z;

  if (x < -10 || x > 10) velocities[i].x *= -1;
  if (y < -10 || y > 10) velocities[i].y *= -1;
  if (z < -5 || z > 5) velocities[i].z *= -1;

  positionsArray[i * 3] = x;
  positionsArray[i * 3 + 1] = y;
  positionsArray[i * 3 + 2] = z;

  currentPositions.push(new THREE.Vector3(x, y, z));

}

pointsRef.current.geometry.attributes.position.needsUpdate = true;

const linePositions = [];

for (let i = 0; i < count; i++) {

  for (let j = i + 1; j < count; j++) {

    const dist = currentPositions[i].distanceTo(currentPositions[j]);

    if (dist < 2.5) {

      linePositions.push(
        currentPositions[i].x, currentPositions[i].y, currentPositions[i].z,
        currentPositions[j].x, currentPositions[j].y, currentPositions[j].z
      );

    }

  }

}

linesRef.current.geometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(linePositions, 3)
);


});

return (
<> <points ref={pointsRef}> <bufferGeometry> <bufferAttribute
         attach="attributes-position"
         count={count}
         array={positions}
         itemSize={3}
       /> </bufferGeometry> <pointsMaterial size={0.15} color="#22C55E" transparent opacity={0.8} /> </points>


  <lineSegments ref={linesRef}>
    <bufferGeometry />
    <lineBasicMaterial color="#F97316" transparent opacity={0.3} />
  </lineSegments>
</>


);
};

export default function ParticleNetwork() {

return (


<div className="absolute inset-0 z-0 opacity-40 pointer-events-none">

  <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
    <Particles count={120} />
  </Canvas>

</div>


);

}
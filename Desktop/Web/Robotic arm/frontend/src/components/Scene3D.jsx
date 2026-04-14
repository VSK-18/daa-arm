import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Center, Text, Float } from '@react-three/drei';
import * as THREE from 'three';

const Cube = ({ position, color, opacity = 1, size = 0.8 }) => (
  <mesh position={position}>
    <boxGeometry args={[size, size, size]} />
    <meshStandardMaterial 
      color={color} 
      transparent={opacity < 1} 
      opacity={opacity} 
      emissive={color} 
      emissiveIntensity={opacity < 1 ? 0 : 0.5}
    />
  </mesh>
);

const ArmLink = ({ length, radius = 0.1, color = "#94a3b8" }) => (
    <mesh position={[0, length / 2, 0]}>
        <cylinderGeometry args={[radius, radius, length, 16]} />
        <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
    </mesh>
);

const RoboticArm6DOF = ({ joints }) => {
    // Joint angles in degrees
    const angles = joints || [0, 0, 0, 0, 0, 0];
    const rad = angles.map(a => THREE.MathUtils.degToRad(a));

    return (
        <group position={[0, 0, 0]}>
            {/* Base */}
            <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[0.3, 0.4, 0.1, 32]} />
                <meshStandardMaterial color="#334155" />
            </mesh>

            {/* Joint 1: Waist */}
            <group rotation={[0, rad[0], 0]}>
                <ArmLink length={0.5} color="#22d3ee" /> {/* Link 1 */}
                
                {/* Joint 2: Shoulder */}
                <group position={[0, 0.5, 0]} rotation={[rad[1], 0, 0]}>
                    <ArmLink length={0.5} /> {/* Link 2 */}

                    {/* Joint 3: Elbow */}
                    <group position={[0, 0.5, 0]} rotation={[rad[2], 0, 0]}>
                        <ArmLink length={0.5} /> {/* Link 3 */}

                        {/* Joint 4: Wrist Roll */}
                        <group position={[0, 0.5, 0]} rotation={[0, rad[3], 0]}>
                            <ArmLink length={0.2} radius={0.05} color="#d946ef" />

                            {/* Joint 5: Wrist Pitch */}
                            <group position={[0, 0.2, 0]} rotation={[rad[4], 0, 0]}>
                                <ArmLink length={0.2} radius={0.05} color="#d946ef" />

                                {/* Joint 6: Wrist Yaw/Roll */}
                                <group position={[0, 0.2, 0]} rotation={[0, rad[5], 0]}>
                                    <mesh>
                                        <sphereGeometry args={[0.1]} />
                                        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} />
                                    </mesh>
                                    <pointLight intensity={1} color="white" />
                                </group>
                            </group>
                        </group>
                    </group>
                </group>
            </group>
        </group>
    );
};

const PathfindingVisuals = ({ gridSize, obstacles, start, target, dijkstra, bellman, showDijkstra, showBellman, currentPos }) => (
    <group>
        <Grid 
            infiniteGrid 
            fadeDistance={30} 
            cellColor="#1e293b" 
            sectionColor="#334155" 
            sectionSize={1} 
            cellSize={1} 
            position={[gridSize.width/2 - 0.5, -0.5, gridSize.height/2 - 0.5]}
        />

        <mesh position={[gridSize.width/2 - 0.5, gridSize.depth/2 - 0.5, gridSize.height/2 - 0.5]}>
            <boxGeometry args={[gridSize.width, gridSize.depth, gridSize.height]} />
            <meshBasicMaterial color="#334155" wireframe transparent opacity={0.1} />
        </mesh>

        {obstacles.map((obs, i) => <Cube key={`obs-${i}`} position={obs} color="#334155" />)}

        {showDijkstra && dijkstra?.visited.map((pos, i) => (
            <Cube key={`d-v-${i}`} position={pos} color="#22d3ee" opacity={0.05} size={0.4} />
        ))}
        {showBellman && bellman?.visited.map((pos, i) => (
            <Cube key={`b-v-${i}`} position={pos} color="#fbbf24" opacity={0.02} size={0.3} />
        ))}

        <Cube position={start} color="#10b981"  />
        <Cube position={target} color="#d946ef" />

        {showDijkstra && dijkstra?.path.map((pos, i) => <Cube key={`d-p-${i}`} position={pos} color="#22d3ee" opacity={0.3} size={0.6} />)}
        {showBellman && bellman?.path.map((pos, i) => <Cube key={`b-p-${i}`} position={pos} color="#fbbf24" opacity={0.3} size={0.6} />)}

        {currentPos && (
             <group position={currentPos}>
                <mesh>
                    <octahedronGeometry args={[0.4]} />
                    <meshStandardMaterial color="#ffffff" emissive="#22d3ee" emissiveIntensity={1} />
                </mesh>
                <pointLight intensity={2} color="#22d3ee" />
             </group>
        )}
    </group>
);

const Scene3D = ({ 
  activeTab,
  gridSize, 
  obstacles, 
  start, 
  target, 
  dijkstra, 
  bellman, 
  showDijkstra, 
  showBellman, 
  currentPos,
  kinematicsRes 
}) => {
  return (
    <div className="canvas-container">
      <Canvas shadows>
        <color attach="background" args={['#0f172a']} />
        <PerspectiveCamera makeDefault position={[10, 10, 10]} fov={50} />
        <OrbitControls makeDefault />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />

        <Center top>
           {activeTab === 'pathfinder' ? (
               <PathfindingVisuals 
                gridSize={gridSize} 
                obstacles={obstacles} 
                start={start} 
                target={target} 
                dijkstra={dijkstra} 
                bellman={bellman} 
                showDijkstra={showDijkstra} 
                showBellman={showBellman} 
                currentPos={currentPos} 
               />
           ) : (
               <group>
                    <Grid infiniteGrid fadeDistance={20} cellColor="#1e293b" sectionColor="#334155" />
                    <RoboticArm6DOF joints={kinematicsRes?.joints} />
                    {/* Target position indicator */}
                    {/* Note: In a real 3D scene, coordinate systems mapping needs care. 
                        Here we render the arm at origin and the grid accordingly. */}
               </group>
           )}
        </Center>
      </Canvas>

      <div className="legend">
        <div className="legend-item">
          <div className="color-box" style={{ background: activeTab === 'pathfinder' ? '#10b981' : '#22d3ee' }}></div>
          <span>{activeTab === 'pathfinder' ? 'Start' : 'Waist Base'}</span>
        </div>
        <div className="legend-item">
          <div className="color-box" style={{ background: '#d946ef' }}></div>
          <span>{activeTab === 'pathfinder' ? 'Target' : 'Wrist Joints'}</span>
        </div>
      </div>
    </div>
  );
};

export default Scene3D;

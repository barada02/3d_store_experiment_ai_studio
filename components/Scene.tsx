import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars, SoftShadows, Grid } from '@react-three/drei';
import { Player } from './Player';
import { WorldConfig } from '../types';

interface SceneProps {
  config: WorldConfig;
}

const Walls: React.FC<{ walls: WorldConfig['walls'] }> = ({ walls }) => {
  return (
    <group>
      {walls.map((wall) => (
        <mesh 
          key={wall.id} 
          position={wall.position} 
          scale={wall.scale} 
          castShadow 
          receiveShadow
        >
          <boxGeometry />
          <meshStandardMaterial color={wall.color} roughness={0.2} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
};

export const Scene: React.FC<SceneProps> = ({ config }) => {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas shadows camera={{ position: [0, 8, 12], fov: 50 }}>
        {/* Environment Settings */}
        <color attach="background" args={[config.skyColor]} />
        <fog attach="fog" args={[config.fogColor, 5, 40]} />
        
        <ambientLight intensity={config.ambientLightIntensity} />
        <directionalLight 
          position={[10, 20, 10]} 
          intensity={1.5} 
          castShadow 
          shadow-mapSize={[1024, 1024]}
        />
        
        {/* Soft shadows for realism */}
        <SoftShadows size={10} samples={10} focus={0.5} />

        {/* The World Content */}
        <Player walls={config.walls} />
        <Walls walls={config.walls} />
        
        {/* Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color={config.groundColor} />
        </mesh>
        
        {/* Helper Grid */}
        <Grid 
          infiniteGrid 
          fadeDistance={30} 
          fadeStrength={1.5} 
          sectionColor={config.skyColor} 
          cellColor={config.skyColor === '#000000' ? '#333' : '#aaa'} 
        />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      </Canvas>
    </div>
  );
};

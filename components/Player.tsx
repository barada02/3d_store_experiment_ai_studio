import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Mesh } from 'three';
import { Wall } from '../types';

interface PlayerProps {
  startPosition?: [number, number, number];
  walls: Wall[];
}

const PLAYER_SIZE = 1; // The player is a 1x1x1 cube
const HALF_SIZE = PLAYER_SIZE / 2;

export const Player: React.FC<PlayerProps> = ({ startPosition = [0, 0.5, 0], walls }) => {
  const meshRef = useRef<Mesh>(null);
  const keys = useRef<{ [key: string]: boolean }>({});

  // Keyboard event listeners
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Simple AABB Collision Detection
  const checkCollision = (position: Vector3): boolean => {
    for (const wall of walls) {
      // Calculate wall bounds
      // Wall position is center, scale is full dimensions
      const wallHalfWidth = wall.scale[0] / 2;
      const wallHalfDepth = wall.scale[2] / 2;

      const minX = wall.position[0] - wallHalfWidth;
      const maxX = wall.position[0] + wallHalfWidth;
      const minZ = wall.position[2] - wallHalfDepth;
      const maxZ = wall.position[2] + wallHalfDepth;

      // Player bounds at new position
      const pMinX = position.x - HALF_SIZE;
      const pMaxX = position.x + HALF_SIZE;
      const pMinZ = position.z - HALF_SIZE;
      const pMaxZ = position.z + HALF_SIZE;

      // Check intersection
      const collisionX = pMinX < maxX && pMaxX > minX;
      const collisionZ = pMinZ < maxZ && pMaxZ > minZ;

      if (collisionX && collisionZ) {
        return true;
      }
    }
    return false;
  };

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const speed = 5;
    const direction = new Vector3();

    // Calculate direction based on keys
    if (keys.current['ArrowUp'] || keys.current['KeyW']) direction.z -= 1;
    if (keys.current['ArrowDown'] || keys.current['KeyS']) direction.z += 1;
    if (keys.current['ArrowLeft'] || keys.current['KeyA']) direction.x -= 1;
    if (keys.current['ArrowRight'] || keys.current['KeyD']) direction.x += 1;

    direction.normalize();

    // Current position
    const currentPos = meshRef.current.position.clone();
    
    // Attempt movement on X axis
    if (direction.x !== 0) {
      const nextPosX = currentPos.clone();
      nextPosX.x += direction.x * speed * delta;
      
      if (!checkCollision(nextPosX)) {
        meshRef.current.position.x = nextPosX.x;
      }
    }

    // Attempt movement on Z axis (independent check allows sliding)
    if (direction.z !== 0) {
      // Re-read current position in case X changed
      const nextPosZ = meshRef.current.position.clone();
      nextPosZ.z += direction.z * speed * delta;
      
      if (!checkCollision(nextPosZ)) {
        meshRef.current.position.z = nextPosZ.z;
      }
    }

    // Basic Camera Follow
    const cameraOffset = new Vector3(0, 10, 10);
    const targetCameraPos = meshRef.current.position.clone().add(cameraOffset);
    
    // Smooth camera lerp
    state.camera.position.lerp(targetCameraPos, 0.1);
    state.camera.lookAt(meshRef.current.position);
  });

  return (
    <mesh ref={meshRef} position={new Vector3(...startPosition)} castShadow receiveShadow>
      <boxGeometry args={[PLAYER_SIZE, PLAYER_SIZE, PLAYER_SIZE]} />
      <meshStandardMaterial color="#ffffff" emissive="#aaaaaa" />
      <pointLight position={[0, 0.5, 0]} intensity={1.5} distance={8} color="white" />
    </mesh>
  );
};

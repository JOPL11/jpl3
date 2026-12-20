'use client';

import { useEffect, useLayoutEffect, useState, Suspense, useRef, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import styles from './Logo3D.module.css';
import { EffectComposer } from '@react-three/postprocessing';
import { HalfFloatType, ReinhardToneMapping, WebGLRenderer } from 'three';
import { Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { DepthOfField  } from '@react-three/postprocessing';
import { Bloom } from '@react-three/postprocessing';
import { SMAA } from '@react-three/postprocessing';
//import SoftParticlesComponent from './SoftParticlesComponent';



const random2D = `
float random2D(vec2 value)
{
    return fract(sin(dot(value.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}
`;
const holographicVertexShader = `
uniform float uTime;
uniform float uHover;

varying vec3 vPosition;
varying vec3 vNormal;

float random2D(vec2 value) {
  return fract(sin(dot(value.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
  // Position
  vec4 modelPosition = modelMatrix * vec4(position, 1.0);
  
  // Glitch band that sweeps up the model
  float glitchBand = sin(uTime * 0.5) * 0.5 + 0.5;  // 0-1 value that moves up and down
  float verticalPosition = modelPosition.y * 0.5 + 0.5;  // Normalize to 0-1 range
  
  // Calculate distance from glitch band with some easing
  float distanceToBand = abs(verticalPosition - glitchBand);
 float glitchAmount = 1.0 - smoothstep(0.0, 0.2, distanceToBand);
  
  // Only apply glitch when close to the band
  float glitchStrength = 0.0;
  if (distanceToBand < 0.9) {
    // Create more interesting glitch pattern
    float glitchTime = uTime * 7.0 + modelPosition.x * 10.0;
    glitchStrength = sin(glitchTime) * sin(glitchTime * 0.2) * sin(glitchTime * 0.25);
    glitchStrength = abs(glitchStrength);
    glitchStrength = pow(glitchStrength, 0.5) * 2.0;  // Sharper peaks
    
    // Apply the band falloff
    glitchStrength *= glitchAmount * (0.5 + 0.5 * uHover);
    
    // Apply glitch to position - more on X and Z axes
    modelPosition.x += (random2D(modelPosition.xz + uTime) - 0.5) * glitchStrength * 0.5;
    modelPosition.z += (random2D(modelPosition.zy + uTime * 1.5) - 0.5) * glitchStrength * 0.5;
  }
  
  // Final position
  gl_Position = projectionMatrix * viewMatrix * modelPosition;
  
  // Model normal
  vec4 modelNormal = modelMatrix * vec4(normal, 0.0);
  
  // Varyings
  vPosition = modelPosition.xyz;
  vNormal = modelNormal.xyz;
}
`;
        // ${effects}
const holographicFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uHover;
  
  varying vec3 vPosition;
  varying vec3 vNormal;
  
  // Noise function
  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(10.9898, 118.233))) * 23758.9453123);
  }
  
  void main() {
    // Base color with fresnel effect
vec3 normal = normalize(vNormal);
vec3 viewDir = normalize(cameraPosition + vPosition);
float facing = clamp(abs(dot(normal, viewDir)), 0.0, 1.0);
float fresnel = pow(1.0 - facing, 1.5);
    
    // Thin scan lines with high frequency
    float scanLine = sin(vPosition.y * 0.2 + uTime * 1.0) * 0.8 + 0.3;
    scanLine = smoothstep(2.9, 12.9, scanLine);  // Wider transition for taller dark line
    
    // Add subtle secondary pattern
    float scanLine2 = sin(vPosition.y * 0.8 - uTime * 1.0) * 1.22 + 0.75;
    scanLine = min(scanLine, scanLine2);  // Combine patterns for more detail
    
    // High contrast for visibility
    scanLine = mix(0.2, 0.6, scanLine);
    
    // Base color - using a slightly darker base to make lines pop
    vec3 finalColor = uColor * (0.9 + fresnel * 2.9);
    
    // Apply scan lines
    finalColor *= scanLine;
    
    // Subtle noise for digital feel
    vec2 uv = gl_FragCoord.xy / 50.0;
    finalColor += (random(uv + uTime * 0.5) - 0.8) * 0.06;
    
    // Final color with alpha
   // finalColor = min(finalColor, vec3(6.0));
    gl_FragColor = vec4(finalColor, 1.9 * (0.5 + fresnel * 0.5));
  }
`;

const materialParameters = {}
//materialParameters.color = '#0f81bd'
const hologram = new THREE.ShaderMaterial({
      vertexShader: holographicVertexShader,
      fragmentShader: holographicFragmentShader,
      uniforms:
      {
          uTime: new THREE.Uniform(0),
          uColor: new THREE.Uniform(new THREE.Color(0.2, 1.4, 4.0)),
          uEmissiveColor: new THREE.Uniform(new THREE.Color(0x0f81bd)), // Red emissive color
          uEmissiveStrength: { value: 33.0 }, // Emissive strength
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
     // specular: 0x000000, // Disable specular reflection
      blending: THREE.AdditiveBlending
})


// Preload the GLB file
useGLTF.preload('/assets/logo.glb');

// ---------------------------------------------------------------------------
// iOS support
// Everything iOS-specific is gated behind `isIOS`, so Android / Windows /
// macOS / Linux keep exactly the same render path as before.
// ---------------------------------------------------------------------------
// iPadOS 13+ reports itself as "MacIntel", so UA sniffing alone misses iPads.
function detectIOS() {
  if (typeof window === 'undefined' || !window.navigator) return false;
  const ua = navigator.userAgent || '';
  const classicIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return classicIOS || iPadOS;
}

// Individual switches so you can bisect on a real device if anything still looks off.
const IOS_TWEAKS = {
  noMultisampling: true, // MSAA + half-float + alpha render targets are flaky in Safari
  noCompositingLayerHack: true, // drop translate3d / backface-hidden on the canvas
  clipAndIsolate: true, // clip the container + isolate its stacking context
  edgeFeather: true, // soft vertical fade so any residual box edge can't show
  panYTouchAction: true, // let the page scroll when a finger starts on the logo
};

// OrbitControls sets touch-action:none on the canvas, which on iOS traps the page
// scroll whenever a finger lands on the 350px-tall logo. Re-allow vertical panning.
// Must be rendered AFTER <OrbitControls /> so it runs after controls.connect().
function IOSTouchAction() {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const el = gl.domElement;
    el.style.touchAction = 'pan-y';
    el.style.webkitTouchCallout = 'none';
    el.style.webkitUserSelect = 'none';
    el.style.userSelect = 'none';
  }, [gl]);
  return null;
}

// Custom hook for mobile detection
function useMobileDetect() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIfMobile = () => {
      const isMobileDevice = window.innerWidth < 768; // Common breakpoint for tablets and below
      setIsMobile(isMobileDevice);
    };
    
    // Set initial value
    checkIfMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIfMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  return isMobile;
}



// Component for hologram corner points
function HologramCorners({ size = 0.1, distance = 1.2, intensity = 2.0 }) {
  const points = useMemo(() => [
    // Top points (two corners)
  
  {/*  { position: [-distance, distance, -1.5] },    // Top-left
    { position: [-distance, distance, -2.0] },  
     { position: [-distance, distance, -2.5] }, 
    { position: [-distance, distance, -1.5] }, 
    { position: [-distance, distance, -1.0] }, 
    { position: [-distance, distance, -0.5] }, 
    { position: [-distance, distance, 0] }, 
    { position: [-distance, distance, 0.5] },                   
    { position: [-distance, distance, 1.0] },      
    { position: [-distance, distance, 1.5] },   
    { position: [-distance, distance, 2.0] },  
    { position: [-distance, distance, 2.5] }, 
    { position: [distance, distance, -1.5] },     // Top-right
    { position: [distance, distance, -2.0] },  
    { position: [distance, distance, -2.5] }, 
    { position: [distance, distance, -1.5] }, 
    { position: [distance, distance, -1.0] }, 
    { position: [distance, distance, -0.5] }, 
    { position: [distance, distance, 0] }, 
    { position: [distance, distance, 0.5] },                   
    { position: [distance, distance, 1.0] },      
    { position: [distance, distance, 1.5] },   
    { position: [distance, distance, 2.0] },  
    { position: [distance, distance, 2.5] },  ,
    
    // Middle points
    { position: [-distance, 0, -0.5] },          // Middle-left
    { position: [distance, 0, -0.5] },           // Middle-right
    
    // Bottom point (single, centered)
    { position: [0, -distance, -2.0] },  
    { position: [0, -distance, -2.5] }, 
   
   { position: [0, -distance, -1.5] }, 
    { position: [0, -distance, -1.0] }, 
    { position: [0, -distance, -0.5] },   
    { position: [1, -distance, 0] }, 
    { position: [-0.5, -distance, 0.8] },             
   { position: [0, -distance, 1.0] },   
    { position: [0, -distance, 1.5] },   
    { position: [0, -distance, 2.0] },   

*/}
  ], [distance]);

  return (
    <group>
      {points.map((point, index) => (
        <mesh key={index} position={point.position}>
          <boxGeometry args={[0.03, -0.03, 0.03]} />
          <meshPhongMaterial 
            color="#87ceeb"
            emissive="#87ceeb"
            emissiveIntensity={intensity}
            toneMapped={false}
            transparent
            opacity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

function LogoCorners({ size = 0.1, distance = 1.0, intensity = 2.0 }) {
  console.log('LogoCorners is rendering');
  const lines = useMemo(() => [
 {/*   { position: [1.1, 0.02, 0.25] },  
    { position: [1.1, 0.54, 0.25] },

    { position: [1.1, 0.02, -0.65] },  
    { position: [1.1, 0.54, -0.65] },

    { position: [0.5, 0.54, 0.25] },
    { position: [0.5, 0.02, -0.65] },  

    { position: [-0.85, -0.5, 0.25] },
    { position: [-0.85, -0.5, -0.65] },
    
    { position: [0.1, 0.54, -0.65] },
    { position: [-0.4, 0.54, -0.65] },

    { position: [-1.7, 0.54, 0.25] },
    { position: [-1.7, 0.54, 0.25] },

    { position: [-1.7, 1.0, -0.65] },
    { position: [-1.7, 1.0, 0.25] },

    { position: [-1.7, -0.9, -0.65] },
    { position: [-1.7, -0.9, 0.25] },*/} 
  ], []);
  
  {/* 
  return (
    <group>
      {lines.map((line, index) => (
        <mesh key={index} position={line.position}>
       <boxGeometry args={[0.01, 0.01, 0.25]} />
          <meshBasicMaterial 
            color="#87ceeb"
            wireframe={false}
            transparent={false}
            opacity={0.01}
          />
        </mesh>
      ))}
    </group>
  ); */}
}

function LogoLongs({ size = 0.1, distance = 1.0, intensity = 2.0 }) {
  const lines2 = useMemo(() => [
 {/*  { position: [ 1.25, 0.02, 0.05 ] },  
    { position: [ 1.25, 0.54, 0.05 ] },

    { position: [ 1.25, 0.02, -0.45 ] },  
    { position: [ 1.25, 0.54, -0.45 ] },

    { position: [-1.05, -0.5, 0.05 ] },
    { position: [-1.05, -0.5, -0.48 ] },

    { position: [0.2, 1.0, -0.45 ] },
    { position: [0.2, 1.0, 0.05 ] },

    { position: [0.2, 0.3, -0.45 ] },
    { position: [0.2, 0.3, 0.05 ] }, */}  
  ], []);
  {/* 
  return (
    <group>
      {lines2.map((line, index) => (
        <mesh key={index} position={line.position}>
       <boxGeometry args={[0.25, 0.01, 0.01]} />
          <meshBasicMaterial 
            color="#87ceeb"
            wireframe={false}
            transparent={false}
            opacity={0.01}
          />
        </mesh>
      ))}
    </group>
  ); */}
}


// Model component with holographic toggle
function Model({ url, position = [0, -0.4, 0], isHolographic, onHolographicChange, isHovered, isMobile }) {
  const { scene } = useGLTF(url);
  const groupRef = useRef();
  const modelScale = isMobile ? 0.028 : 0.045;
  // Update cursor style based on hover state
  useEffect(() => {
    if (groupRef.current) {
      document.body.style.cursor = isHovered ? 'pointer' : 'auto';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [isHovered]);
  
  // Create holographic material
  const hologramMaterial = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: holographicVertexShader,
    fragmentShader: holographicFragmentShader,
    uniforms: {
      uTime: new THREE.Uniform(0),
      uColor: new THREE.Uniform(new THREE.Color(0.2, 1.4, 4.0)),
      uHover: { value: 0 }
    },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), []);

  // Animation frame for holographic effect
  useFrame(({ clock }) => {
    if (isHolographic) {
      hologramMaterial.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  // Apply materials to meshes
useLayoutEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        // Store original material if not already stored
// Store original material if not already stored
if (!child.userData.originalMaterial) {
  child.userData.originalMaterial = child.material; // Store GLB's original
  child.geometry.computeVertexNormals();
  // Create your custom material and store it
 child.userData.customMaterial = new THREE.MeshStandardMaterial({
  color: 0x141917,
  metalness: 0.3,        // Metallic property
  roughness: 0.2,        // Roughness property
  emissive: 0x141917,
  flatShading: false
});
}
// Apply appropriate material
child.material = isHolographic 
  ? hologramMaterial 
  : child.userData.customMaterial; // Use your custom material, not origina
      }
    });
  }, [scene, isHolographic, hologramMaterial]);

  


  return (
    <group 
      ref={groupRef}
      position={position} 
      onClick={() => onHolographicChange(!isHolographic)}
    >
    <primitive object={scene} scale={modelScale} />
{isHolographic && (
  <>
    <HologramCorners />
    <LogoCorners />
    <LogoLongs />
    {/* <OscillatingBoxes count={152} color={0x35aeea} /> */}
  </>
)}
  {/*{isHovered && <OscillatingBoxes count={152} color={0x35aeea} />} */}
    </group>
  );
}

function OscillatingBoxes({ count = 152, color = 0x35aeea }) {
  const ref = useRef();
  const startTime = useRef(null); // time of first frame, so delays count from mount
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const data = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (Math.random() * 0.5 - 0.5) * 1.9,
    y: (Math.random() * -0.2 - 0.5) * 1.9,
    delay: i * 0.1,
  })), [count]);

  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: 0.5, toneMapped: false,
  }), [color]);

  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (startTime.current === null) startTime.current = now;
    const t = now - startTime.current;

    for (let i = 0; i < count; i++) {
      const { x, y, delay } = data[i];
      const elapsed = t - delay;
      if (elapsed < 0) {
        dummy.position.set(x, y, 0);
        dummy.scale.set(0, 0, 0);
      } else {
        const fade = THREE.MathUtils.smoothstep(elapsed, 0, 1.5); // grow in over 1.5s
        const z = Math.sin(elapsed * 0.5) * 22;
        const isElongated = Math.floor(elapsed * 2) % 2 === 0;
        dummy.position.set(x, y, z);
        dummy.scale.set(0.08 * fade, 0.08 * fade, (isElongated ? 1 : 0.1) * fade);
      }
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[null, null, count]} material={material}>
      <boxGeometry args={[0.2, 0.2, 1]} />
    </instancedMesh>
  );
}

function NameText() {
  const texture = useTexture('/assets/janpeiro.png');
  
  useEffect(() => {
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
    }
  }, [texture]);

  return (
    <mesh position={[0.1, -0.8, 0.5]}>
      <planeGeometry args={[0.88, 0.15]} />
      <meshBasicMaterial 
        map={texture}
        transparent={true}
        alphaTest={0.5}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}

function OrbitingCube({ radius = 2.5, speed = 0.5, positionOffset = 1.3, rotationSpeed = 8, visible = true }) {
  const cubeRef = useRef();
  const lightRef = useRef();
  const smallCube1Ref = useRef();
  const smallCube2Ref = useRef();
  const smallCube3Ref = useRef();
  
  useFrame(({ clock }) => {
    if (!cubeRef.current || !visible) return;

    const time = clock.getElapsedTime() * speed;
    const phaseShift = time * 0.3;
    
    const x = Math.sin(time * 0.1 + positionOffset  + phaseShift) * radius * 1.2;
    const y = Math.sin(time * 0.1 + positionOffset + phaseShift * 0.1) * radius * 1.7;
    const z = Math.cos(time * 0.1 + positionOffset + phaseShift) * radius * 1.6;
    
    // Update main cube position and rotation
    cubeRef.current.position.set(x, y, z);
    cubeRef.current.rotation.x = time * rotationSpeed;
    cubeRef.current.rotation.y = time * rotationSpeed * 0.5;


    
    // Update light position
    if (lightRef.current) {
      lightRef.current.position.set(x, y, z);
    }

    // Update small orbiting cubes
    if (smallCube1Ref.current) {
      const orbitTime = time * 2; // Faster orbit
      const orbitRadius = 0.15;
      smallCube1Ref.current.position.x = Math.sin(orbitTime) * orbitRadius;
      smallCube1Ref.current.position.y = Math.cos(orbitTime) * orbitRadius;
      smallCube1Ref.current.rotation.x = time * 2;
      smallCube1Ref.current.rotation.y = time * 1.5;
    }

    if (smallCube2Ref.current) {
      const orbitTime = time * 1.5 + Math.PI; // Offset by 180 degrees
      const orbitRadius = 0.1;
      smallCube2Ref.current.position.x = Math.cos(orbitTime) * orbitRadius;
      smallCube2Ref.current.position.z = Math.sin(orbitTime) * orbitRadius;
      smallCube2Ref.current.rotation.x = time * 1.5;
      smallCube2Ref.current.rotation.z = time * 2;
    }

    if (smallCube3Ref.current) {
      const orbitTime = time * 2.8 + Math.PI; // Offset by 180 degrees
      const orbitRadius = 0.19;
      smallCube3Ref.current.position.x = Math.cos(orbitTime) * orbitRadius;
      smallCube3Ref.current.position.z = Math.sin(orbitTime) * orbitRadius;
      smallCube3Ref.current.rotation.x = time * 2.5;
      smallCube3Ref.current.rotation.z = time * 2.5;
    }
  });

  return (
    <group>
      <group ref={cubeRef} visible={visible}>
        <mesh>
          <sphereGeometry args={[0.03, 8, 16]} />
          <meshPhysicalMaterial 
            color="#FFFFFF"
            emissive="#2a6f85"
            emissiveIntensity={22}
            toneMapped={false}
          />
        </mesh>
        
        {/* First small orbiting cube */}
        <mesh ref={smallCube1Ref}>
          <boxGeometry args={[0.02, 0.02, 0.02]} />
          <meshPhysicalMaterial 
            color="#FFFFFF"
            emissive="#FFFFFF"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
        
        {/* Second small orbiting cube */}
        <mesh ref={smallCube2Ref}>
          <boxGeometry args={[0.015, 0.015, 0.015]} />
          <meshPhysicalMaterial 
            color="#FFFFFF"
            emissive="#FFFFFF"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>

        {/* Third small orbiting cube */}
        <mesh ref={smallCube3Ref}>
          <boxGeometry args={[0.019, 0.019, 0.019]} />
          <meshPhysicalMaterial 
            color="#FFFFFF"
            emissive="#FFFFFF"
            emissiveIntensity={2.5}
            toneMapped={false}
          />
        </mesh>
      </group>
      
      <pointLight 
        ref={lightRef}
        color="#FFFFFF" 
        intensity={visible ? 0 : 0} 
        distance={3} 
        decay={2} 
      />
    </group>
  );
}


function Scene({ modelUrl }) {
  const isMobile = useMobileDetect();
  const [isHolographic, setIsHolographic] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  
  // Toggle holographic effect on hover
  useEffect(() => {
    if (isHovered) {
      setIsHolographic(false);
    } else {
      const timer = setTimeout(() => {
        setIsHolographic(true);
      }, 500); // small delay before the hologram comes back
      return () => clearTimeout(timer);
    }
  }, [isHovered]);

  return (
    <>
      <ambientLight intensity={3.0} color={0xFFFFFF} />
      <directionalLight 
        position={[0, 44, 200]} 
        intensity={1.3}
        color="#87cacf"
      />
     
      <group
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
      >
      <Model 
        url={modelUrl} 
        isHolographic={isHolographic}
        onHolographicChange={setIsHolographic}
        isHovered={isHovered}
        isMobile={isMobile}
      />
      

      {/* First cube <NameText /> */}



      <OrbitingCube speed={1.3} positionOffset={0} rotationSpeed={1} />
      
      {/* Second cube with offset position and different speed  visible={!isHolographic} */}
      <OrbitingCube  speed={1.4} positionOffset={Math.PI} rotationSpeed={-0.8} />

      <OrbitingCube  speed={1.2} positionOffset={Math.PI / 2} rotationSpeed={0.9} />
       <pointLight position={[2, -4, 11]} intensity={33.3} color="#87cacf" />
      <pointLight position={[2, 0, 8]} intensity={33.3} color="#87cacf" />
      <pointLight position={[-3.5, -0.7, 5.5]} intensity={44} color="#87cacf" />
      <pointLight position={[7, 0.5, 4.8]} intensity={33.2} color="#87cacf" />
      </group>
  {/* Second cube with offset position and different speed 
      {!isMobile && !isHolographic && (
        <SoftParticlesComponent 
          particleCount={6} 
          orbitingGroups={1}
          centralParticleSize={17}  
          orbitingParticleSize={9} 
          orbitRadius={0.6}       
          orbitSpeed={0.2}
          particleOrbitSpeed={1.0}
          position={[0, 0, 0]}     
        />
      )} */}
    </>
  );
}

// Loading bar component
const LoadingBar = ({ width = 80 }) => {
  const [progress, setProgress] = useState(0);
  const animationRef = useRef();

  useEffect(() => {
    const animate = () => {
      setProgress(prev => {
        // Bounce between 20% and 80% for a smooth loading effect
        const newProgress = prev + 0.02;
        return newProgress > 0.8 ? 0.2 : newProgress;
      });
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  return (
    <div style={{
      position: 'absolute',
      bottom: '50%',
      left: '50%',
      transform: 'translateX(-50%)',
      width: `${width * 0.5}px`,
      height: '4px',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderRadius: '2px',
      overflow: 'hidden',
      zIndex: 10
    }}>
      <div style={{
        width: `${progress * 100}%`,
        height: '100%',
        backgroundColor: '#fff',
        transition: 'width 300ms ease-out',
        borderRadius: '2px'
      }} />
    </div>
  );
};

// ─── Full-bleed header ─────────────────────────────────────
// With FULL_BLEED the 3D canvas is a 100vw × (mount-time viewport height) layer
// that sits BEHIND the page content and scrolls with the page, while this
// component's own layout box keeps its original size (width 100vw × height + 25),
// so the page structure and spacing don't change. Set to false to roll back to
// the original in-flow canvas.
const FULL_BLEED = true;
const BASE_CAMERA_Z = 4.7; // must match the <Canvas camera> position below
const BASE_FOV = 45;       // must match the <Canvas camera> fov below

// Keeps the logo exactly the same size and position on screen while the canvas
// grows taller: the camera's world-units-per-pixel stays constant (so the fov
// widens with the canvas height), and a view offset slides the frustum so the
// origin lands `originY` px from the top of the canvas (where it used to be).
function FullBleedCamera({ baseHeight, originY }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  useLayoutEffect(() => {
    if (!camera.isPerspectiveCamera || !size.width || !size.height) return;
    const d = BASE_CAMERA_Z;
    const unitsPerPx = (2 * d * Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2))) / baseHeight;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan((unitsPerPx * size.height) / 2 / d));
    camera.setViewOffset(size.width, size.height, 0, size.height / 2 - originY, size.width, size.height);
    camera.updateProjectionMatrix();
    return () => {
      camera.clearViewOffset();
      camera.fov = BASE_FOV;
      camera.updateProjectionMatrix();
    };
  }, [camera, size.width, size.height, baseHeight, originY]);

  return null;
}

export default function Logo3D({ width = '100vw', height = 350, className = '', onContextLost, fullBleed = FULL_BLEED }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const isIOS = useMemo(detectIOS, []);
  const canvasRef = useRef();
  const isMobile = useMobileDetect();
  const rendererRef = useRef();
  const resizeTimeout = useRef();

  // ── Full-bleed layer measurements ──
  const boxRef = useRef(null);     // this component's own layout box (keeps its footprint)
  const layerRef = useRef(null);   // the tall canvas layer
  const [layerH, setLayerH] = useState(0);     // layer height in px (the viewport height at mount)
  const [layerTop, setLayerTop] = useState(0); // page Y of the box top; the layer starts at page Y = 0
  const [inView, setInView] = useState(true);

  // "Mounted dvh": the height is captured at mount and re-measured when the width
  // changes (rotation / window resize). On touch devices the URL bar changes
  // innerHeight while scrolling, and re-sizing a WebGL canvas for that would
  // flicker, so there only a width change counts.
  useLayoutEffect(() => {
    if (!fullBleed) return;
    const box = boxRef.current;
    if (!box) return;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let lastW = window.innerWidth;

    const measure = (force) => {
      const w = window.innerWidth;
      if (force === true || !coarse || w !== lastW) {
        setLayerH(window.innerHeight);
        lastW = w;
      }
      setLayerTop(Math.round(box.getBoundingClientRect().top + window.scrollY));
    };

    measure(true);
    const ro = new ResizeObserver(() => measure(false));
    ro.observe(box);
    ro.observe(document.body); // content above the logo can change the box's page position
    const onResize = () => measure(false);
    const onOrient = () => setTimeout(() => measure(true), 250);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrient);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
    };
  }, [fullBleed]);

  // The layer scrolls away with the page; stop rendering the heavy scene (bloom +
  // SMAA) once it's off-screen.
  useEffect(() => {
    if (!fullBleed || !layerH) return;
    const el = layerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '120px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [fullBleed, layerH]);

  // Force explicit desktop dimensions for problematic browsers
  const isLibreWolf = typeof window !== 'undefined' && window.navigator.userAgent.includes('LibreWolf');
  const desktopWidth = isLibreWolf ? '100vw' : (width === '100vw' ? window.innerWidth : width);
  const desktopHeight = isLibreWolf ? 625 : height;

  useEffect(() => {
  const container = canvasRef.current?.parentElement;
  if (container) {
    console.log('Container width:', container.getBoundingClientRect().width);
    console.log('Window width:', window.innerWidth);
    console.log('Container style:', container.style.width);
  }
}, []);

  // Handle resize with debounce
const handleResize = useCallback(() => {
  if (!rendererRef.current || !canvasRef.current) return;
  
  // Clear any pending resize
  if (resizeTimeout.current) {
    clearTimeout(resizeTimeout.current);
  }
  
  // Force clear canvas immediately
  const gl = rendererRef.current.getContext();
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  
  resizeTimeout.current = setTimeout(() => {
    if (!canvasRef.current || !rendererRef.current) return;
    
    // Use explicit desktop dimensions for LibreWolf
    const canvasWidth = isLibreWolf ? desktopWidth : 
      (width === '100vw' ? window.innerWidth : canvasRef.current.parentElement.getBoundingClientRect().width);
    
    const canvasHeight = isLibreWolf ? desktopHeight : height;
    
    const pixelRatio = Math.min(window.devicePixelRatio, isMobile ? 1 : 1.25);
    
    // Update renderer size and pixel ratio
    rendererRef.current.setPixelRatio(pixelRatio);
    rendererRef.current.setSize(canvasWidth, canvasHeight, false);
    
    // Force a re-render to clear any artifacts
    if (rendererRef.current.getScene && rendererRef.current.getCamera) {
      rendererRef.current.render(
        rendererRef.current.getScene(), 
        rendererRef.current.getCamera()
      );
    }
  }, 50);
}, [isMobile, width, height]);

  // Set up resize listener
  useEffect(() => {
      window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeTimeout.current) {
        clearTimeout(resizeTimeout.current);
      }
    };
  }, [handleResize]);

  // Initial render and setup
  const onCreated = useCallback(({ gl, scene, camera, size }) => {
    setIsLoaded(true);
    gl.setClearColor(0, 0, 0, 0);
    scene.background = null;
    
    // Store renderer with additional methods
    rendererRef.current = {
      ...gl,
      getScene: () => scene,
      getCamera: () => camera
    };
    
    // Trigger initial resize
    handleResize();
  }, [handleResize]);

  return (
    <div 
      ref={boxRef}
      className={`${styles.logoContainer} ${className}`} 
      style={{ 
          width: isLibreWolf ? `${desktopWidth}px` : '100vw', 
          height: isLibreWolf ? `${desktopHeight + 25}px` : `${height + 25}px`,
          position: 'relative',
          overflow: 'visible', // Allow overflow
          opacity: isLoaded ? 1 : 1,
          transition: 'opacity 500ms ease-in-out',
          visibility: isLoaded ? 'visible' : 'visible',
          maxWidth: 'none', // Add this
          minWidth: isLibreWolf ? `${desktopWidth}px` : '100vw', // Add this
          ...(!fullBleed && isIOS && IOS_TWEAKS.clipAndIsolate ? {
            overflow: 'hidden',
            isolation: 'isolate',
          } : null),
          ...(!fullBleed && isIOS && IOS_TWEAKS.edgeFeather ? {
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 12%, #000 88%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, transparent 0, #000 12%, #000 88%, transparent 100%)',
          } : null),
      }}
    >
      {!isLoaded && <LoadingBar width={width} />}
      {(() => {
      const canvasNode = (
      <Canvas 
        ref={canvasRef}
        className={styles.canvasContainer}
        camera={{ position: [0, 0, 4.9], fov: 45, near: 0.1, far: 1000 }}
        gl={{
          //antialias: true,
          powerPreference: 'high-performance',
          alpha: true,
          premultipliedAlpha: false,
          preserveDrawingBuffer: false,
          stencil: false,
          depth: true,
        }}
        // the full-bleed canvas has ~2.4x the pixels, so cap the pixel ratio a bit lower
        dpr={isMobile ? 1 : (fullBleed ? [1, 1.15] : [1, 1.25])}
        frameloop={fullBleed && !inView ? 'demand' : 'always'}
        onCreated={({ gl, scene }) => {
          setIsLoaded(true);
          gl.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 1.5));
          gl.setClearColor(0, 0, 0, 0);
          scene.background = null;
          
          // Force clear the canvas
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

          // iOS can kill WebGL contexts under memory pressure; let the wrapper fall back to 2D
          if (isIOS && onContextLost) {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              onContextLost();
            }, { once: true });
          }
        }}
        style={{
          display: 'block',
          background: 'transparent',
          ...(isIOS && IOS_TWEAKS.noCompositingLayerHack ? null : {
            WebkitBackfaceVisibility: 'hidden',
            WebkitTransform: 'translate3d(0,0,0)',
            transform: 'translate3d(0,0,0)',
          }),
          overflow: 'visible', // Allow canvas content to overflow
          width: '100vw', // Make canvas full viewport width
          maxWidth: 'none', // Add this
          minWidth: '100vw', // Add this
        }}
      >
        <color attach="background" args={[0x000000, 0]} />
        {fullBleed && <FullBleedCamera baseHeight={height + 25} originY={layerTop + (height + 25) / 2} />}
        <Suspense fallback={null}>
     {/*       {!isMobile && (
            <>
            {console.log('isMobile:', isMobile)}
            {console.log('Should render EffectComposer:', !isMobile)}
            <DepthOfField
                  focusDistance={0.1}
                  focalLength={0.0005}
                  blur={0}    
                  blendFunction={BlendFunction.NORMAL} 
                  opacity={1}  
                  target={[0, 0, -1]} 
                  bokehScale={1} 
                  width={width} 
                  height={height}
                  resolutionY={height / 2}
                  resolutionX={width / 2} 
                /> 
            </>
          )} */}
            <EffectComposer multisampling={isIOS && IOS_TWEAKS.noMultisampling ? 0 : undefined}>
            <SMAA />
              <Bloom 
                luminanceThreshold={0.5} 
                mipmapBlur 
                luminanceSmoothing={0.4} 
                intensity={0.5} 
                kernelSize={1}
              />
            </EffectComposer>
           
   
          <Scene modelUrl="/assets/logo.glb" />
   
        </Suspense>
        <OrbitControls 
          enableZoom={false}
          autoRotate
          autoRotateSpeed={0.01}
          minPolarAngle={Math.PI / 2}  // Limit vertical rotation
          maxPolarAngle={Math.PI / 1.5}
          minAzimuthAngle={-Math.PI / 4} // Limit left rotation (in radians)
          maxAzimuthAngle={Math.PI / 4}  
          enablePan={false}
          enableDamping={true}
          dampingFactor={0.1}
          rotateSpeed={0.3}
          target={[0, 0, 0]}
        />
        {isIOS && IOS_TWEAKS.panYTouchAction && <IOSTouchAction />}
      </Canvas>
      );

      if (!fullBleed) return canvasNode;
      if (!layerH) return null; // not measured yet

      // The tall layer: anchored to the top of the PAGE (not the box), centred on
      // the viewport width, painted behind the page content (z-index -1; the page
      // CSS must not trap it in a stacking context above the content), and
      // pointer-events enabled so the logo's hover/click still works through the
      // transparent wrappers in front of it.
      return (
        <div
          ref={layerRef}
          style={{
            position: 'absolute',
            left: '50%',
            top: -layerTop,
            width: '100vw',
            height: layerH,
            transform: 'translateX(-50%)',
            zIndex: -1,
            pointerEvents: 'auto',
            overflow: isIOS && IOS_TWEAKS.clipAndIsolate ? 'hidden' : 'visible',
            isolation: 'isolate',
            ...(isIOS && IOS_TWEAKS.edgeFeather ? {
              // fade only the bottom edge into the page; a top fade would dim the logo itself
              WebkitMaskImage: 'linear-gradient(to bottom, #000 0, #000 88%, transparent 100%)',
              maskImage: 'linear-gradient(to bottom, #000 0, #000 88%, transparent 100%)',
            } : null),
          }}
        >
          {canvasNode}
        </div>
      );
      })()}
    </div>
  );
}
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectType, MaskType } from "../types";

// Import all shaders
import {
  mouseRevealFragmentShader,
  mouseRevealVertexShader,
} from "../shaders/mouseReveal";
import {
  circleRevealFragmentShader,
  circleRevealVertexShader,
} from "../shaders/circleReveal";
import {
  fadeTransitionFragmentShader,
  fadeTransitionVertexShader,
} from "../shaders/fadeTransition";
import {
  wipeRevealFragmentShader,
  wipeRevealVertexShader,
} from "../shaders/wipeReveal";
import {
  diagonalWipeFragmentShader,
  diagonalWipeVertexShader,
} from "../shaders/diagonalWipe";
import {
  pixelateDissolveFragmentShader,
  pixelateDissolveVertexShader,
} from "../shaders/pixelateDissolve";
import {
  radialWipeFragmentShader,
  radialWipeVertexShader,
} from "../shaders/radialWipe";
import {
  zoomRevealFragmentShader,
  zoomRevealVertexShader,
} from "../shaders/zoomReveal";
import {
  rippleDistortionFragmentShader,
  rippleDistortionVertexShader,
} from "../shaders/rippleDistortion";
import {
  glitchTransitionFragmentShader,
  glitchTransitionVertexShader,
} from "../shaders/glitchTransition";

interface SceneContentProps {
  photoTexture: THREE.Texture;
  maskTexture: THREE.Texture;
  effect: EffectType;
}

const SceneContent = ({
  photoTexture,
  maskTexture,
  effect,
}: SceneContentProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { gl } = useThree();
  const [mousePos, setMousePos] = useState(new THREE.Vector2(0.5, 0.5));
  const [clickPos, setClickPos] = useState(new THREE.Vector2(0.5, 0.5));
  const [isRevealing, setIsRevealing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState(0);

  // Get shader and uniforms based on effect type
  const { vertexShader, fragmentShader, uniforms } = useMemo(() => {
    const baseUniforms = {
      uPhotoTexture: { value: photoTexture },
      uMaskTexture: { value: maskTexture },
    };

    switch (effect) {
      case "mouseReveal":
        return {
          vertexShader: mouseRevealVertexShader,
          fragmentShader: mouseRevealFragmentShader,
          uniforms: {
            ...baseUniforms,
            uMousePosition: { value: mousePos },
            uRevealRadius: { value: 0.15 },
            uIsRevealing: { value: false },
          },
        };

      case "circleReveal":
        return {
          vertexShader: circleRevealVertexShader,
          fragmentShader: circleRevealFragmentShader,
          uniforms: {
            ...baseUniforms,
            uClickPosition: { value: clickPos },
            uRevealProgress: { value: 0 },
            uIsRevealing: { value: false },
          },
        };

      case "fadeTransition":
        return {
          vertexShader: fadeTransitionVertexShader,
          fragmentShader: fadeTransitionFragmentShader,
          uniforms: {
            ...baseUniforms,
            uFadeProgress: { value: 0 },
          },
        };

      case "wipeReveal":
        return {
          vertexShader: wipeRevealVertexShader,
          fragmentShader: wipeRevealFragmentShader,
          uniforms: {
            ...baseUniforms,
            uWipeProgress: { value: 0 },
          },
        };

      case "diagonalWipe":
        return {
          vertexShader: diagonalWipeVertexShader,
          fragmentShader: diagonalWipeFragmentShader,
          uniforms: {
            ...baseUniforms,
            uWipeProgress: { value: 0 },
          },
        };

      case "pixelateDissolve":
        return {
          vertexShader: pixelateDissolveVertexShader,
          fragmentShader: pixelateDissolveFragmentShader,
          uniforms: {
            ...baseUniforms,
            uPixelSize: { value: 0.01 },
            uDissolveProgress: { value: 0 },
          },
        };

      case "radialWipe":
        return {
          vertexShader: radialWipeVertexShader,
          fragmentShader: radialWipeFragmentShader,
          uniforms: {
            ...baseUniforms,
            uSweepAngle: { value: 0 },
          },
        };

      case "zoomReveal":
        return {
          vertexShader: zoomRevealVertexShader,
          fragmentShader: zoomRevealFragmentShader,
          uniforms: {
            ...baseUniforms,
            uZoomProgress: { value: 0 },
            uZoomCenter: { value: new THREE.Vector2(0.5, 0.5) },
          },
        };

      case "rippleDistortion":
        return {
          vertexShader: rippleDistortionVertexShader,
          fragmentShader: rippleDistortionFragmentShader,
          uniforms: {
            ...baseUniforms,
            uRippleCenter: { value: mousePos },
            uRippleTime: { value: 0 },
            uRippleIntensity: { value: 0.5 },
          },
        };

      case "glitchTransition":
        return {
          vertexShader: glitchTransitionVertexShader,
          fragmentShader: glitchTransitionFragmentShader,
          uniforms: {
            ...baseUniforms,
            uGlitchIntensity: { value: 0 },
            uTime: { value: 0 },
          },
        };

      default:
        return {
          vertexShader: mouseRevealVertexShader,
          fragmentShader: mouseRevealFragmentShader,
          uniforms: baseUniforms,
        };
    }
  }, [effect, photoTexture, maskTexture, mousePos, clickPos]);

  // Handle mouse/touch events
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;
      setMousePos(new THREE.Vector2(x, y));

      if (effect === "mouseReveal" || effect === "rippleDistortion") {
        setIsRevealing(true);
      }
    };

    const handleClick = (e: MouseEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;

      if (effect === "circleReveal") {
        setClickPos(new THREE.Vector2(x, y));
        setIsRevealing(true);
        setProgress(0);
      } else if (effect === "rippleDistortion") {
        setMousePos(new THREE.Vector2(x, y));
        setTime(0);
      }
    };

    const canvas = gl.domElement;
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("click", handleClick);

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("click", handleClick);
    };
  }, [gl, effect]);

  // Animation loop
  useFrame((state, delta) => {
    if (!meshRef.current || !meshRef.current.material) return;

    const material = meshRef.current.material as THREE.ShaderMaterial;
    setTime((t) => t + delta);

    switch (effect) {
      case "mouseReveal":
        material.uniforms.uMousePosition.value = mousePos;
        material.uniforms.uIsRevealing.value = isRevealing;
        break;

      case "circleReveal":
        if (isRevealing) {
          const newProgress = Math.min(progress + delta * 0.4, 1.5);
          setProgress(newProgress);
          material.uniforms.uRevealProgress.value = newProgress;
          material.uniforms.uIsRevealing.value = true;

          if (newProgress >= 1.5) {
            setTimeout(() => {
              setIsRevealing(false);
              setProgress(0);
            }, 500);
          }
        }
        break;

      case "fadeTransition":
        {
          const newProgress = (Math.sin(time * 0.5) + 1) * 0.5;
          material.uniforms.uFadeProgress.value = newProgress;
        }
        break;

      case "wipeReveal":
        {
          const newProgress = (Math.sin(time * 0.4) + 1) * 0.5;
          material.uniforms.uWipeProgress.value = newProgress;
        }
        break;

      case "diagonalWipe":
        {
          const newProgress = (Math.sin(time * 0.4) + 1) * 0.5;
          material.uniforms.uWipeProgress.value = newProgress;
        }
        break;

      case "pixelateDissolve":
        {
          const newProgress = (Math.sin(time * 0.3) + 1) * 0.5;
          material.uniforms.uDissolveProgress.value = newProgress;
        }
        break;

      case "radialWipe":
        {
          const angle = (time * 0.5) % (Math.PI * 2);
          material.uniforms.uSweepAngle.value = angle;
        }
        break;

      case "zoomReveal":
        {
          const newProgress = (Math.sin(time * 0.4) + 1) * 0.5;
          material.uniforms.uZoomProgress.value = newProgress;
        }
        break;

      case "rippleDistortion":
        material.uniforms.uRippleCenter.value = mousePos;
        material.uniforms.uRippleTime.value = time;
        break;

      case "glitchTransition":
        {
          const intensity = (Math.sin(time * 0.5) + 1) * 0.5;
          material.uniforms.uGlitchIntensity.value = intensity;
          material.uniforms.uTime.value = time;
        }
        break;
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
};

interface ThreeSceneProps {
  photoUrl: string;
  maskType: MaskType;
  effect: EffectType;
}

export const ThreeScene = ({ photoUrl, maskType, effect }: ThreeSceneProps) => {
  const [photoTexture, setPhotoTexture] = useState<THREE.Texture | null>(null);
  const [maskTexture, setMaskTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();

    // Load photo texture
    loader.load(photoUrl, (texture) => {
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      setPhotoTexture(texture);
    });

    // Generate mask texture (placeholder until real masks are added)
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      // Background gradient
      const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
      gradient.addColorStop(0, "#d32f2f");
      gradient.addColorStop(0.5, "#b71c1c");
      gradient.addColorStop(1, "#c62828");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 512);

      // Mask face shape
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.beginPath();
      ctx.ellipse(256, 256, 150, 200, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
      ctx.beginPath();
      ctx.ellipse(206, 226, 25, 35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(306, 226, 25, 35, 0, 0, Math.PI * 2);
      ctx.fill();

      // Mouth (varies by mask type)
      if (maskType === "hannya" || maskType === "oni") {
        // Angry mouth with fangs
        ctx.beginPath();
        ctx.arc(256, 320, 50, 0, Math.PI);
        ctx.fill();
        // Fangs
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.beginPath();
        ctx.moveTo(220, 320);
        ctx.lineTo(230, 350);
        ctx.lineTo(240, 320);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(272, 320);
        ctx.lineTo(282, 350);
        ctx.lineTo(292, 320);
        ctx.fill();
      } else if (maskType === "okame" || maskType === "hyottoko") {
        // Happy mouth
        ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
        ctx.beginPath();
        ctx.arc(256, 296, 30, Math.PI, 0);
        ctx.fill();
      } else {
        // Neutral mouth
        ctx.beginPath();
        ctx.arc(256, 296, 40, 0, Math.PI);
        ctx.fill();
      }

      // Special features by mask type
      if (maskType === "kitsune") {
        // Fox ears/whiskers indication
        ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(150, 240);
        ctx.lineTo(100, 220);
        ctx.moveTo(362, 240);
        ctx.lineTo(412, 220);
        ctx.stroke();
      } else if (maskType === "tengu") {
        // Long nose
        ctx.fillStyle = "rgba(211, 47, 47, 0.9)";
        ctx.beginPath();
        ctx.ellipse(256, 280, 20, 40, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    setMaskTexture(texture);
  }, [photoUrl, maskType]);

  if (!photoTexture || !maskTexture) {
    return (
      <div className="w-full h-[400px] md:h-[600px] flex items-center justify-center bg-black rounded-xl">
        <div className="text-white text-lg animate-pulse">Loading scene...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-[400px] md:h-[600px] bg-black rounded-xl overflow-hidden shadow-2xl">
      <Canvas
        camera={{ position: [0, 0, 2], fov: 50 }}
        className="w-full h-full"
      >
        <SceneContent
          photoTexture={photoTexture}
          maskTexture={maskTexture}
          effect={effect}
        />
      </Canvas>
    </div>
  );
};

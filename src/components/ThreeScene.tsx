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
  const { gl, invalidate } = useThree();
  const [mousePos, setMousePos] = useState(new THREE.Vector2(0.5, 0.5));
  const [clickPos, setClickPos] = useState(new THREE.Vector2(0.5, 0.5));
  const [isRevealing, setIsRevealing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState(0);

  // Calculate aspect ratio for plane
  const aspectRatio = useMemo(() => {
    if (photoTexture && photoTexture.image) {
      return photoTexture.image.width / photoTexture.image.height;
    }
    return 1;
  }, [photoTexture]);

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
            uFadeProgress: { value: 0 }, // Start with photo visible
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
        // Debug log (throttled)
        if (Math.random() < 0.01) {
          console.log("Mouse move:", x.toFixed(2), y.toFixed(2));
        }
      }
    };

    const handleClick = (e: MouseEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;

      console.log("Canvas clicked at UV:", x.toFixed(2), y.toFixed(2));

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

    console.log("Event listeners attached for effect:", effect);

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("click", handleClick);
      console.log("Event listeners removed");
    };
  }, [gl, effect]);

  // Animation loop
  useFrame((_state, delta) => {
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
          console.log("Circle reveal progress:", newProgress);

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
          // Log once per second
          if (Math.floor(time) !== Math.floor(time - delta)) {
            console.log("Fade progress:", newProgress.toFixed(2));
          }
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

  // Debug: Log uniforms on first render
  useEffect(() => {
    if (meshRef.current && meshRef.current.material) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      console.log("=== SHADER DEBUG ===");
      console.log("Effect:", effect);
      console.log("Photo texture:", material.uniforms.uPhotoTexture?.value);
      console.log("Mask texture:", material.uniforms.uMaskTexture?.value);
      console.log("Uniforms:", Object.keys(material.uniforms));

      // Test if textures have data
      if (material.uniforms.uPhotoTexture?.value) {
        const photoTex = material.uniforms.uPhotoTexture.value;
        console.log(
          "Photo texture size:",
          photoTex.image?.width,
          "x",
          photoTex.image?.height
        );
      }
      if (material.uniforms.uMaskTexture?.value) {
        const maskTex = material.uniforms.uMaskTexture.value;
        console.log(
          "Mask texture size:",
          maskTex.image?.width,
          "x",
          maskTex.image?.height
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effect]);

  // Force material update when textures change
  useEffect(() => {
    if (meshRef.current?.material) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.needsUpdate = true;

      // Also mark textures for re-upload when effect changes
      if (material.uniforms.uPhotoTexture?.value) {
        material.uniforms.uPhotoTexture.value.needsUpdate = true;
      }
      if (material.uniforms.uMaskTexture?.value) {
        material.uniforms.uMaskTexture.value.needsUpdate = true;
      }

      console.log(
        "Material and textures marked for update due to texture/effect change"
      );
    }
  }, [maskTexture, photoTexture, effect]);

  // Force React Three Fiber to re-render when textures or effect changes
  useEffect(() => {
    invalidate();
    console.log("R3F invalidated for texture/effect update");
  }, [maskTexture, photoTexture, effect, invalidate]);

  // Update uniforms when effect changes to ensure textures are properly bound
  useEffect(() => {
    if (meshRef.current?.material) {
      const material = meshRef.current.material as THREE.ShaderMaterial;

      // Force update the texture uniforms
      if (material.uniforms.uPhotoTexture) {
        material.uniforms.uPhotoTexture.value = photoTexture;
      }
      if (material.uniforms.uMaskTexture) {
        material.uniforms.uMaskTexture.value = maskTexture;
      }

      console.log("Uniforms updated for effect:", effect);
    }
  }, [effect, photoTexture, maskTexture]);

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2 * aspectRatio, 2]} />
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
  const [compositedTexture, setCompositedTexture] =
    useState<THREE.Texture | null>(null);

  console.log("ThreeScene render:", {
    photoUrl: photoUrl.substring(0, 50) + "...",
    maskType,
    effect,
  });

  useEffect(() => {
    const loader = new THREE.TextureLoader();

    // Load photo texture first
    loader.load(
      photoUrl,
      (photoTex) => {
        photoTex.minFilter = THREE.LinearFilter;
        photoTex.magFilter = THREE.LinearFilter;
        photoTex.needsUpdate = true; // Force GPU upload
        console.log(
          "Photo texture loaded:",
          photoTex.image.width,
          "x",
          photoTex.image.height
        );
        setPhotoTexture(photoTex);

        // Now load mask and create composited version
        if (maskType === "tengu") {
          loader.load(
            "/masks/tengu.png",
            (maskTex) => {
              maskTex.minFilter = THREE.LinearFilter;
              maskTex.magFilter = THREE.LinearFilter;
              maskTex.needsUpdate = true; // Force GPU upload
              console.log(
                "Mask loaded:",
                maskTex.image.width,
                "x",
                maskTex.image.height
              );

              // Create composited image: photo + mask overlay
              const canvas = document.createElement("canvas");
              canvas.width = photoTex.image.width;
              canvas.height = photoTex.image.height;
              const ctx = canvas.getContext("2d");

              if (ctx) {
                // Draw photo as base
                ctx.drawImage(photoTex.image, 0, 0);

                // Scale mask to a larger size (60% width, 70% height of canvas)
                const targetWidth = canvas.width * 0.6;
                const targetHeight = canvas.height * 0.7;

                // Calculate scale to fit mask within target dimensions (maintain aspect ratio)
                const scaleX = targetWidth / maskTex.image.width;
                const scaleY = targetHeight / maskTex.image.height;
                const scale = Math.min(scaleX, scaleY); // Use smaller scale to fit within bounds

                const scaledWidth = maskTex.image.width * scale;
                const scaledHeight = maskTex.image.height * scale;

                // Center position matching the guide (centerY = canvas.height / 2.2)
                const centerX = canvas.width / 2;
                const centerY = canvas.height / 2.2;
                const x = centerX - scaledWidth / 2;
                const y = centerY - scaledHeight / 2;

                ctx.drawImage(maskTex.image, x, y, scaledWidth, scaledHeight);

                console.log("Composited texture created (photo + mask)");
                const compositedTex = new THREE.CanvasTexture(canvas);
                compositedTex.minFilter = THREE.LinearFilter;
                compositedTex.magFilter = THREE.LinearFilter;
                compositedTex.needsUpdate = true; // CRITICAL: Force GPU upload
                setCompositedTexture(compositedTex);
              }
            },
            undefined,
            (error) => {
              console.error("Error loading mask:", error);
            }
          );
        } else {
          // For other masks, generate procedural composited texture
          console.log("Generating procedural mask for:", maskType);
          // TODO: Implement procedural mask compositing
          // For now, just use photo as composited (no mask)
          setCompositedTexture(photoTex);
        }
      },
      undefined,
      (error) => {
        console.error("Error loading photo texture:", error);
      }
    );
  }, [photoUrl, maskType]);

  if (!photoTexture || !compositedTexture) {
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
          maskTexture={compositedTexture}
          effect={effect}
        />
      </Canvas>
    </div>
  );
};

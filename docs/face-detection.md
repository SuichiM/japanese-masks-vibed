# Face Detection & Auto-Alignment

**Priority**: 🔴 High  
**Effort**: 4-6 hours  
**Status**: Documented, not implemented

---

## Current Issues with Manual Image Positioning

### Problem: Empty Space After Image Adjustment

**Current Behavior** (as of Nov 6, 2025):

- User uploads image and sees face alignment guide (red oval)
- User drags image to position face within the guide
- When image is moved, empty/black space appears in the canvas borders
- After confirming, this results in non-centered image in Step 3
- The cropping solution (exporting visible area) helps but still shows empty space during positioning

**Example**:

```
┌─────────────────┐
│░░░░░░░░░░░░░░░░░│  ← Empty space (image dragged down/right)
│░░░┌─────────┐░░░│
│░░░│  Image  │░░░│  ← User's photo
│░░░│  Here   │░░░│
│░░░└─────────┘░░░│
└─────────────────┘
```

**Why This Happens**:

- Image maintains its original dimensions
- Canvas is fixed size
- Dragging creates offset but doesn't resize/scale the image
- User expects guide to help center face, but gets black borders

### Desired Behavior

**What Should Happen**:

1. User uploads image
2. **Image is automatically scaled** to fill the canvas/guide area
3. **Face detection identifies face bounds**
4. **Image is resized/scaled** so that the detected face matches the guide oval size
5. Image is positioned so face is centered in guide
6. No empty space visible - image fills entire working area
7. User can still manually adjust if needed

**Visual Goal**:

```
┌─────────────────┐
│█████████████████│  ← Image fills entire canvas
│███┌─────────┐███│  ← Guide overlay
│███│  Face   │███│  ← Detected face matches guide
│███└─────────┘███│
│█████████████████│  ← No empty space
└─────────────────┘
```

### Proposed Solution (Face Detection Integration)

#### Phase 1: Smart Image Scaling (No Face Detection) ✅ IMPLEMENTED

**Status**: ✅ Completed (Nov 6, 2025)

**Implementation**:

- Added `resizeImageWithScale()` utility function in `src/utils/imageProcessing.ts`
- Modified `proceedToGuide()` in `ImageUploader.tsx` to calculate scale and resize image
- Image is now automatically scaled to fill canvas before guide is shown
- Scale calculation uses `Math.max(scaleX, scaleY)` to ensure full coverage

**Changes Made**:

```typescript
// src/utils/imageProcessing.ts
export const resizeImageWithScale = (
  image: HTMLImageElement,
  scale: number
): string => {
  // Scales image by factor while maintaining quality
};

// src/components/ImageUploader.tsx - proceedToGuide()
const scaleX = canvasWidth / img.width;
const scaleY = canvasHeight / img.height;
const scale = Math.max(scaleX, scaleY); // Ensures full coverage

if (scale > 1) {
  const scaledImage = resizeImageWithScale(img, scale);
  setGuideImage(scaledImage);
}
```

**Result**:

- ✅ No more empty space when positioning image
- ✅ Image fills entire canvas working area
- ✅ Better UX - less visible black borders
- ⚠️ Note: User may still need to drag for precise positioning

**Remaining Issues**:

- Image may be larger than canvas after scaling (edges crop out)
- No intelligent face detection yet - user must manually position
- See Phase 2 for automatic face-based positioning

---

#### Phase 2: Face Detection + Intelligent Scaling (PLANNED)

```typescript
// In ImageUploader.tsx - proceedToGuide()
const proceedToGuide = async () => {
  if (previewImage) {
    const img = await loadImage(previewImage);

    // Calculate scale to ensure image covers entire canvas
    const canvasWidth = 1920; // Target canvas width
    const canvasHeight = 1080; // Target canvas height

    const scaleX = canvasWidth / img.width;
    const scaleY = canvasHeight / img.height;

    // Use larger scale to ensure full coverage (may crop edges)
    const scale = Math.max(scaleX, scaleY);

    // Resize image to fill canvas
    const scaledImage = resizeImageWithScale(img, scale);

    setGuideImage(scaledImage);
    setImageOffset({ x: 0, y: 0 });
    setShowPreview(false);
    setShowGuide(true);
  }
};
```

**Phase 2: Face Detection + Intelligent Scaling**

```typescript
// After face detection
const face = await detectFace(img);

if (face) {
  // Get face bounding box
  const faceBox = face.box;
  const faceWidth = faceBox.width;
  const faceHeight = faceBox.height;

  // Calculate scale so face matches guide size
  const guideWidth = canvasWidth * 0.4; // Guide is 40% of canvas
  const guideHeight = canvasHeight * 0.5; // Guide is 50% of canvas

  const scaleX = guideWidth / faceWidth;
  const scaleY = guideHeight / faceHeight;
  const scale = Math.max(scaleX, scaleY);

  // Resize image based on face size
  const scaledImage = resizeImageWithScale(img, scale);

  // Calculate offset to center face in guide
  const guideCenterX = canvasWidth / 2;
  const guideCenterY = canvasHeight / 2.2;

  const faceCenterX = ((faceBox.xMin + faceBox.xMax) / 2) * scale;
  const faceCenterY = ((faceBox.yMin + faceBox.yMax) / 2) * scale;

  const offsetX = guideCenterX - faceCenterX;
  const offsetY = guideCenterY - faceCenterY;

  setGuideImage(scaledImage);
  setImageOffset({ x: offsetX, y: offsetY });
  setShowGuide(true);
}
```

**Phase 3: Handle No Face Detected**

```typescript
// Fallback: Center and scale image to fill canvas
if (!face) {
  // Use smart scaling to fill canvas
  const scale = Math.max(canvasWidth / img.width, canvasHeight / img.height);

  const scaledImage = resizeImageWithScale(img, scale);

  // Center the image
  const offsetX = (canvasWidth - scaledImage.width) / 2;
  const offsetY = (canvasHeight - scaledImage.height) / 2;

  setGuideImage(scaledImage);
  setImageOffset({ x: offsetX, y: offsetY });

  showNotification("No face detected - image centered automatically");
}
```

### Implementation Notes

**New Utility Function Needed**:

```typescript
// src/utils/imageProcessing.ts
export const resizeImageWithScale = (
  img: HTMLImageElement,
  scale: number
): string => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = img.width * scale;
  canvas.height = img.height * scale;

  ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL("image/jpeg", 0.92);
};
```

**Benefits of This Approach**:

- ✅ Eliminates empty space during positioning
- ✅ Image always fills working area
- ✅ Face automatically sized to match guide
- ✅ Better UX - less manual adjustment needed
- ✅ Works with or without face detection

**Implementation Priority**:

1. ~~**Quick Win**: Add smart scaling (Phase 1) - 30 minutes~~ ✅ COMPLETED
2. **Full Solution**: Integrate face detection (Phase 2-3) - 4-6 hours

---

## Overview

Automatically detect facial landmarks and position the mask to perfectly align with the user's face dimensions. Eliminates manual positioning and provides a professional result immediately.

### What It Does

- Detects face position, size, and rotation in the uploaded photo
- Calculates optimal mask position, scale, and rotation
- Auto-applies mask transformation
- Allows manual fine-tuning after auto-detection

---

## Implementation Plan

### Step 1: Add TensorFlow.js Dependencies

```bash
npm install @tensorflow-models/face-landmarks-detection
npm install @tensorflow/tfjs-core @tensorflow/tfjs-converter
npm install @tensorflow/tfjs-backend-webgl
```

**Bundle Impact**: ~5MB (compressed)

---

### Step 2: Create Face Detection Hook

Create `src/hooks/useFaceDetection.ts`:

```typescript
import { useState, useEffect } from "react";
import * as faceLandmarksDetection from "@tensorflow-models/face-landmarks-detection";
import "@tensorflow/tfjs-backend-webgl";

export const useFaceDetection = () => {
  const [detector, setDetector] =
    useState<faceLandmarksDetection.FaceLandmarksDetector | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        setIsLoading(true);
        const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
        const detectorConfig = {
          runtime: "tfjs",
          maxFaces: 1,
          refineLandmarks: true,
        };

        const detector = await faceLandmarksDetection.createDetector(
          model,
          detectorConfig
        );

        setDetector(detector);
        setError(null);
      } catch (err) {
        setError("Failed to load face detection model");
        console.error("Face detection error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadModel();

    return () => {
      detector?.dispose();
    };
  }, []);

  const detectFace = async (image: HTMLImageElement | HTMLVideoElement) => {
    if (!detector) return null;

    try {
      const faces = await detector.estimateFaces(image, {
        flipHorizontal: false,
      });
      return faces[0] || null; // Return first detected face
    } catch (err) {
      console.error("Face detection failed:", err);
      return null;
    }
  };

  return {
    detectFace,
    isReady: !!detector && !isLoading,
    isLoading,
    error,
  };
};
```

---

### Step 3: Calculate Mask Transform

Create `src/utils/faceAlignment.ts`:

```typescript
import { Face } from "@tensorflow-models/face-landmarks-detection";

export interface MaskTransform {
  x: number; // Position X (0-1, normalized)
  y: number; // Position Y (0-1, normalized)
  scale: number; // Scale factor
  rotation: number; // Rotation in radians
}

export const calculateMaskTransform = (
  face: Face,
  imageWidth: number,
  imageHeight: number
): MaskTransform => {
  const keypoints = face.keypoints;

  // Find key facial landmarks
  const leftEye = keypoints.find((p) => p.name === "leftEye") || keypoints[33];
  const rightEye =
    keypoints.find((p) => p.name === "rightEye") || keypoints[263];
  const noseTip = keypoints.find((p) => p.name === "noseTip") || keypoints[1];
  const chin = keypoints[152]; // Bottom of face

  // Calculate face center (slightly above midpoint between eyes and chin)
  const eyesCenterY = (leftEye.y + rightEye.y) / 2;
  const centerX = (leftEye.x + rightEye.x) / 2;
  const centerY = eyesCenterY + (chin.y - eyesCenterY) * 0.3;

  // Calculate face width (distance between eyes * 2.5)
  const eyeDistance = Math.sqrt(
    Math.pow(rightEye.x - leftEye.x, 2) + Math.pow(rightEye.y - leftEye.y, 2)
  );
  const faceWidth = eyeDistance * 2.5;

  // Calculate rotation based on eye angle
  const eyeAngle = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);

  // Normalize to UV coordinates (0-1)
  return {
    x: centerX / imageWidth,
    y: centerY / imageHeight,
    scale: faceWidth / Math.min(imageWidth, imageHeight),
    rotation: eyeAngle,
  };
};

// Helper: Draw debug overlay showing detected landmarks
export const drawFaceLandmarks = (canvas: HTMLCanvasElement, face: Face) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Draw all keypoints
  ctx.fillStyle = "rgba(0, 255, 0, 0.5)";
  face.keypoints.forEach((point) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Draw bounding box
  const box = face.box;
  ctx.strokeStyle = "rgba(255, 0, 0, 0.8)";
  ctx.lineWidth = 2;
  ctx.strokeRect(box.xMin, box.yMin, box.width, box.height);
};
```

---

### Step 4: Update ImageUploader Component

Modify `src/components/ImageUploader.tsx`:

```typescript
import { useFaceDetection } from "../hooks/useFaceDetection";
import { calculateMaskTransform, MaskTransform } from "../utils/faceAlignment";

interface ImageUploaderProps {
  onImageSelect: (imageUrl: string, transform?: MaskTransform) => void;
}

export const ImageUploader = ({ onImageSelect }: ImageUploaderProps) => {
  const { detectFace, isReady, isLoading } = useFaceDetection();
  const [isDetecting, setIsDetecting] = useState(false);

  // ... existing code ...

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageUrl = event.target?.result as string;
      const img = await loadImage(imageUrl);
      const resized = resizeImage(img, 1920, 1080);

      setGuideImage(resized);
      setShowGuide(true);
    };
    reader.readAsDataURL(file);
  };

  const confirmImage = async () => {
    if (!guideImage) return;

    // Detect face if model is ready
    let transform: MaskTransform | undefined;

    if (isReady) {
      setIsDetecting(true);
      const img = await loadImage(guideImage);
      const face = await detectFace(img);

      if (face) {
        transform = calculateMaskTransform(face, img.width, img.height);
      }
      setIsDetecting(false);
    }

    onImageSelect(guideImage, transform);
    setShowGuide(false);
    setGuideImage(null);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8">
      {/* Existing upload UI */}

      {isLoading && (
        <div className="text-sm text-gray-400 animate-pulse">
          Loading face detection model...
        </div>
      )}

      {isDetecting && (
        <div className="text-sm text-japanese-red animate-pulse">
          Detecting face position...
        </div>
      )}

      {/* Rest of component */}
    </div>
  );
};
```

---

### Step 5: Update App.tsx to Pass Transform

```typescript
function App() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [maskTransform, setMaskTransform] = useState<MaskTransform | undefined>();

  const handleImageSelect = (imageUrl: string, transform?: MaskTransform) => {
    setUploadedImage(imageUrl);
    setMaskTransform(transform);
  };

  return (
    // ...
    {!uploadedImage ? (
      <ImageUploader onImageSelect={handleImageSelect} />
    ) : !selectedMask ? (
      <MaskSelector />
    ) : (
      <ThreeScene
        photoUrl={uploadedImage}
        maskType={selectedMask}
        effect={selectedEffect}
        maskTransform={maskTransform}
      />
    )}
  );
}
```

---

### Step 6: Update ThreeScene to Apply Transform

Modify `src/components/ThreeScene.tsx`:

```typescript
interface ThreeSceneProps {
  photoUrl: string;
  maskType: MaskType;
  effect: EffectType;
  maskTransform?: MaskTransform; // NEW
}

const SceneContent = ({
  photoTexture,
  maskTexture,
  effect,
  maskTransform,
}: SceneContentProps & { maskTransform?: MaskTransform }) => {
  // Calculate position and scale for Three.js coordinates
  const position: [number, number, number] = [
    (maskTransform?.x ?? 0.5) * 2 - 1, // Convert 0-1 to -1 to 1
    (maskTransform?.y ?? 0.5) * -2 + 1, // Flip Y and convert
    0.01,
  ];

  const scale = maskTransform?.scale ?? 1;
  const rotation: [number, number, number] = [
    0,
    0,
    maskTransform?.rotation ?? 0,
  ];

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={[scale, scale, 1]}
      rotation={rotation}
    >
      <planeGeometry args={[2, 2]} />
      {shaderMaterial}
    </mesh>
  );
};
```

---

### Step 7: Add Manual Adjustment UI (Optional)

Create `src/components/MaskAdjustment.tsx`:

```typescript
import { MaskTransform } from "../utils/faceAlignment";

interface MaskAdjustmentProps {
  transform: MaskTransform;
  onChange: (transform: MaskTransform) => void;
}

export const MaskAdjustment = ({
  transform,
  onChange,
}: MaskAdjustmentProps) => {
  const updateTransform = (key: keyof MaskTransform, value: number) => {
    onChange({ ...transform, [key]: value });
  };

  return (
    <div className="bg-japanese-gray p-4 rounded-xl space-y-4">
      <h3 className="text-white font-bold mb-2">Fine-tune Position</h3>

      <div>
        <label className="text-sm text-gray-300 block mb-1">
          Position X: {transform.x.toFixed(2)}
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={transform.x}
          onChange={(e) => updateTransform("x", parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="text-sm text-gray-300 block mb-1">
          Position Y: {transform.y.toFixed(2)}
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={transform.y}
          onChange={(e) => updateTransform("y", parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="text-sm text-gray-300 block mb-1">
          Scale: {transform.scale.toFixed(2)}
        </label>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.05"
          value={transform.scale}
          onChange={(e) => updateTransform("scale", parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="text-sm text-gray-300 block mb-1">
          Rotation: {((transform.rotation * 180) / Math.PI).toFixed(0)}°
        </label>
        <input
          type="range"
          min="-0.5"
          max="0.5"
          step="0.01"
          value={transform.rotation}
          onChange={(e) =>
            updateTransform("rotation", parseFloat(e.target.value))
          }
          className="w-full"
        />
      </div>

      <button
        className="w-full px-4 py-2 bg-japanese-lightGray hover:bg-gray-600 text-white rounded-lg"
        onClick={() => onChange({ x: 0.5, y: 0.5, scale: 1, rotation: 0 })}
      >
        Reset to Center
      </button>
    </div>
  );
};
```

Add to ThreeScene:

```typescript
<div className="flex flex-col lg:flex-row gap-4">
  <ThreeScene {...props} />
  <MaskAdjustment
    transform={maskTransform || { x: 0.5, y: 0.5, scale: 1, rotation: 0 }}
    onChange={setMaskTransform}
  />
</div>
```

---

## Benefits

✅ **Eliminates manual positioning** - No more trial and error  
✅ **Professional results instantly** - Perfect alignment on first try  
✅ **Better UX** - Especially for non-technical users  
✅ **Handles rotated faces** - Auto-corrects head tilt  
✅ **Works with all mask types** - Scales appropriately

---

## Challenges

⚠️ **Bundle size increase** - TensorFlow.js adds ~5MB (can lazy load)  
⚠️ **Model loading time** - 2-3 seconds on first load (show loading state)  
⚠️ **Performance on low-end devices** - May be slow on older phones  
⚠️ **Browser compatibility** - Needs WebGL support  
⚠️ **Multiple faces** - Currently only handles first detected face  
⚠️ **Side profiles** - Works best with frontal faces

---

## Optimization Tips

### Lazy Load the Model

```typescript
const [shouldLoadModel, setShouldLoadModel] = useState(false);

// Only load when user uploads image
useEffect(() => {
  if (uploadedImage && !detector) {
    setShouldLoadModel(true);
  }
}, [uploadedImage]);
```

### Cache Model Locally

```typescript
// TensorFlow.js automatically caches in IndexedDB
// But you can pre-load during idle time:
useEffect(() => {
  if ("requestIdleCallback" in window) {
    requestIdleCallback(() => {
      // Pre-load model during idle time
    });
  }
}, []);
```

### Fallback for Failed Detection

```typescript
const face = await detectFace(img);

if (!face) {
  // Use default center position
  transform = { x: 0.5, y: 0.5, scale: 1, rotation: 0 };
  showNotification("No face detected - using default position");
}
```

---

## Testing Checklist

- [ ] Test with frontal face photos
- [ ] Test with tilted head angles
- [ ] Test with multiple faces (should handle first face)
- [ ] Test with no faces (should fallback gracefully)
- [ ] Test on mobile devices
- [ ] Test model loading states
- [ ] Test error handling
- [ ] Verify performance impact

---

## Next Steps After Implementation

1. Add **face detection confidence indicator** (show quality score)
2. Implement **face tracking in video** (real-time updates)
3. Support **multiple faces** (let user select which one)
4. Add **face expression detection** (choose mask based on emotion)

---

_Estimated implementation time: 4-6 hours_  
_Recommended to implement: After core features are stable_

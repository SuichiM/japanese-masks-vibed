# Export & Download Functionality

**Priority**: 🔴 High  
**Effort**: 2-3 hours  
**Status**: Documented, not implemented

---

## Overview

Allow users to save their final composed image with mask and effects applied. Essential feature for sharing creations and building user engagement.

### What It Does

- Captures the Three.js canvas as an image
- Supports PNG (lossless) and JPEG (smaller size) formats
- Allows quality adjustment for JPEG
- Optional high-resolution export (2x, 4x)
- Web Share API integration for mobile
- Adds subtle watermark (optional)

---

## Implementation Plan

### Step 1: Create Export Utility

Create `src/utils/exportImage.ts`:

```typescript
import * as THREE from "three";

export type ExportFormat = "png" | "jpeg";

export interface ExportOptions {
  format: ExportFormat;
  quality?: number; // 0-100, only for JPEG
  filename?: string;
  scale?: number; // Resolution multiplier (1x, 2x, 4x)
  addWatermark?: boolean;
}

/**
 * Capture canvas as data URL
 */
export const captureCanvas = (
  gl: THREE.WebGLRenderer,
  format: ExportFormat = "png",
  quality: number = 95
): string => {
  const canvas = gl.domElement;
  const mimeType = format === "png" ? "image/png" : "image/jpeg";
  const qualityNormalized = quality / 100;

  return canvas.toDataURL(mimeType, qualityNormalized);
};

/**
 * Download image from data URL
 */
export const downloadImage = (dataUrl: string, filename: string) => {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Convert data URL to Blob
 */
export const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
  const response = await fetch(dataUrl);
  return response.blob();
};

/**
 * Add watermark to canvas
 */
export const addWatermark = (
  canvas: HTMLCanvasElement,
  text: string = "Japanese Masks Vibe"
): HTMLCanvasElement => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const watermarkCanvas = document.createElement("canvas");
  watermarkCanvas.width = canvas.width;
  watermarkCanvas.height = canvas.height;
  const watermarkCtx = watermarkCanvas.getContext("2d")!;

  // Copy original canvas
  watermarkCtx.drawImage(canvas, 0, 0);

  // Add watermark
  const fontSize = Math.floor(canvas.height * 0.03);
  watermarkCtx.font = `${fontSize}px sans-serif`;
  watermarkCtx.fillStyle = "rgba(255, 255, 255, 0.3)";
  watermarkCtx.textAlign = "right";
  watermarkCtx.textBaseline = "bottom";

  const padding = fontSize;
  watermarkCtx.fillText(text, canvas.width - padding, canvas.height - padding);

  return watermarkCanvas;
};

/**
 * Generate filename with timestamp
 */
export const generateFilename = (
  maskType: string,
  effect: string,
  format: ExportFormat
): string => {
  const timestamp = new Date().toISOString().slice(0, 10);
  return `japanese-mask-${maskType}-${effect}-${timestamp}.${format}`;
};
```

---

### Step 2: Create Export Component

Create `src/components/ExportControls.tsx`:

```typescript
import { useState } from "react";
import { useThree } from "@react-three/fiber";
import { cn } from "../utils/cn";
import {
  captureCanvas,
  downloadImage,
  dataUrlToBlob,
  addWatermark,
  generateFilename,
  ExportFormat,
} from "../utils/exportImage";
import { MaskType, EffectType } from "../types";

interface ExportControlsProps {
  maskType: MaskType;
  effect: EffectType;
}

export const ExportControls = ({ maskType, effect }: ExportControlsProps) => {
  const { gl } = useThree();
  const [format, setFormat] = useState<ExportFormat>("png");
  const [quality, setQuality] = useState(95);
  const [includeWatermark, setIncludeWatermark] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleDownload = async () => {
    setIsExporting(true);

    try {
      let dataUrl = captureCanvas(gl, format, quality);

      // Add watermark if enabled
      if (includeWatermark) {
        const img = await loadImageFromDataUrl(dataUrl);
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);

        const watermarkedCanvas = addWatermark(canvas);
        dataUrl = watermarkedCanvas.toDataURL(
          format === "png" ? "image/png" : "image/jpeg",
          quality / 100
        );
      }

      const filename = generateFilename(maskType, effect, format);
      downloadImage(dataUrl, filename);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export image. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    // Check if Web Share API is supported
    if (!navigator.share) {
      // Fallback to download
      handleDownload();
      return;
    }

    setIsExporting(true);

    try {
      const dataUrl = captureCanvas(gl, "png", 100);
      const blob = await dataUrlToBlob(dataUrl);
      const filename = generateFilename(maskType, effect, "png");
      const file = new File([blob], filename, { type: "image/png" });

      await navigator.share({
        files: [file],
        title: "My Japanese Mask Creation",
        text: `Check out my ${maskType} mask with ${effect} effect!`,
      });
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        console.error("Share failed:", error);
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-japanese-gray p-4 rounded-xl space-y-4">
      <h3 className="text-white font-bold">Export Image</h3>

      {/* Format Selection */}
      <div>
        <label className="text-sm text-gray-300 block mb-2">Format</label>
        <div className="flex gap-2">
          <button
            className={cn(
              "flex-1 px-4 py-2 rounded-lg transition-all",
              format === "png"
                ? "bg-japanese-red text-white"
                : "bg-japanese-lightGray text-gray-300 hover:bg-gray-600"
            )}
            onClick={() => setFormat("png")}
          >
            PNG
            <span className="block text-xs opacity-70">Lossless</span>
          </button>
          <button
            className={cn(
              "flex-1 px-4 py-2 rounded-lg transition-all",
              format === "jpeg"
                ? "bg-japanese-red text-white"
                : "bg-japanese-lightGray text-gray-300 hover:bg-gray-600"
            )}
            onClick={() => setFormat("jpeg")}
          >
            JPEG
            <span className="block text-xs opacity-70">Smaller</span>
          </button>
        </div>
      </div>

      {/* Quality Slider (JPEG only) */}
      {format === "jpeg" && (
        <div>
          <label className="text-sm text-gray-300 block mb-2">
            Quality: {quality}%
          </label>
          <input
            type="range"
            min="50"
            max="100"
            step="5"
            value={quality}
            onChange={(e) => setQuality(parseInt(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Smaller file</span>
            <span>Better quality</span>
          </div>
        </div>
      )}

      {/* Watermark Toggle */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="watermark"
          checked={includeWatermark}
          onChange={(e) => setIncludeWatermark(e.target.checked)}
          className="rounded"
        />
        <label htmlFor="watermark" className="text-sm text-gray-300">
          Add watermark
        </label>
      </div>

      {/* Export Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleDownload}
          disabled={isExporting}
          className={cn(
            "flex-1 px-6 py-3 rounded-xl font-bold transition-all",
            "bg-japanese-red hover:bg-japanese-darkRed text-white",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isExporting ? "⏳ Exporting..." : "💾 Download"}
        </button>

        {navigator.share && (
          <button
            onClick={handleShare}
            disabled={isExporting}
            className={cn(
              "flex-1 px-6 py-3 rounded-xl font-bold transition-all",
              "bg-japanese-lightGray hover:bg-gray-600 text-white",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            📤 Share
          </button>
        )}
      </div>

      {/* File Size Estimate */}
      <p className="text-xs text-gray-500 text-center">
        Estimated size: ~{format === "png" ? "2-4" : "0.5-1"}MB
      </p>
    </div>
  );
};

// Helper function
const loadImageFromDataUrl = (dataUrl: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
};
```

---

### Step 3: Add Export Controls to ThreeScene

Modify `src/components/ThreeScene.tsx`:

```typescript
export const ThreeScene = ({ photoUrl, maskType, effect }: ThreeSceneProps) => {
  // ... existing code ...

  return (
    <div className="space-y-4">
      {/* Three.js Canvas */}
      <div className="w-full h-[400px] md:h-[600px] bg-black rounded-xl overflow-hidden shadow-2xl">
        <Canvas camera={{ position: [0, 0, 2], fov: 50 }}>
          <SceneContent
            photoTexture={photoTexture}
            maskTexture={maskTexture}
            effect={effect}
          />
        </Canvas>
      </div>

      {/* Export Controls */}
      <Canvas
        style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
      >
        <ExportControls maskType={maskType} effect={effect} />
      </Canvas>
    </div>
  );
};
```

Actually, the Export Controls need access to the Three.js context, so let's refactor:

```typescript
// Better approach: Add export controls in App.tsx
<div className="flex flex-col lg:flex-row gap-4">
  <div className="flex-1">
    <ThreeScene
      photoUrl={uploadedImage}
      maskType={selectedMask}
      effect={selectedEffect}
    />
  </div>

  <div className="lg:w-80">
    <ExportControls maskType={selectedMask} effect={selectedEffect} />
  </div>
</div>
```

---

### Step 4: High-Resolution Export (Optional)

Add to `src/utils/exportImage.ts`:

```typescript
/**
 * Export at higher resolution
 */
export const exportHighRes = (
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  scale: number = 2,
  format: ExportFormat = "png",
  quality: number = 95
): string => {
  const originalSize = gl.getSize(new THREE.Vector2());
  const originalPixelRatio = gl.getPixelRatio();

  // Temporarily increase resolution
  gl.setSize(originalSize.x * scale, originalSize.y * scale);
  gl.setPixelRatio(window.devicePixelRatio * scale);

  // Render at high res
  gl.render(scene, camera);

  // Capture
  const dataUrl = captureCanvas(gl, format, quality);

  // Restore original settings
  gl.setSize(originalSize.x, originalSize.y);
  gl.setPixelRatio(originalPixelRatio);
  gl.render(scene, camera);

  return dataUrl;
};
```

Add resolution selector to ExportControls:

```typescript
const [resolution, setResolution] = useState<1 | 2 | 4>(1);

<div>
  <label className="text-sm text-gray-300 block mb-2">Resolution</label>
  <select
    value={resolution}
    onChange={(e) => setResolution(parseInt(e.target.value) as 1 | 2 | 4)}
    className="w-full px-3 py-2 bg-japanese-lightGray text-white rounded"
  >
    <option value={1}>Standard (1x)</option>
    <option value={2}>High (2x)</option>
    <option value={4}>Ultra (4x)</option>
  </select>
</div>;
```

---

## Benefits

✅ **Essential user feature** - People want to save their creations  
✅ **Social sharing** - Increases virality  
✅ **Portfolio building** - Users can showcase work  
✅ **Easy implementation** - Native browser APIs  
✅ **No backend needed** - Client-side only  
✅ **Multiple formats** - PNG for quality, JPEG for size

---

## Challenges

⚠️ **Canvas size limits** - Most browsers limit to 16384px  
⚠️ **Large file sizes** - High-res PNGs can be 10MB+  
⚠️ **Web Share API** - Limited browser support (mainly mobile)  
⚠️ **CORS issues** - If using external images  
⚠️ **Memory usage** - High-res exports can cause OOM on mobile

---

## Enhancements

### Add Copy to Clipboard

```typescript
const copyToClipboard = async () => {
  const dataUrl = captureCanvas(gl, "png");
  const blob = await dataUrlToBlob(dataUrl);

  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);

  alert("Image copied to clipboard!");
};
```

### Add Export History

```typescript
// Store last 5 exports in localStorage
const saveToHistory = (dataUrl: string) => {
  const history = JSON.parse(localStorage.getItem("exportHistory") || "[]");
  history.unshift({
    dataUrl,
    timestamp: new Date().toISOString(),
    maskType,
    effect,
  });
  localStorage.setItem("exportHistory", JSON.stringify(history.slice(0, 5)));
};
```

### Add Batch Export (All Effects)

```typescript
const exportAllEffects = async () => {
  const effects: EffectType[] = [
    "mouseReveal",
    "circleReveal",
    // ... all effects
  ];

  for (const effect of effects) {
    setSelectedEffect(effect);
    await new Promise((resolve) => setTimeout(resolve, 500)); // Wait for render

    const dataUrl = captureCanvas(gl, "png");
    const filename = generateFilename(maskType, effect, "png");
    downloadImage(dataUrl, filename);
  }
};
```

---

## Testing Checklist

- [ ] PNG export works
- [ ] JPEG export works with quality adjustment
- [ ] Watermark renders correctly
- [ ] Download triggers properly
- [ ] Share API works on mobile (if supported)
- [ ] High-res export doesn't crash
- [ ] File sizes are reasonable
- [ ] Works on different browsers
- [ ] Error handling for failed exports

---

_Estimated implementation time: 2-3 hours_  
_Recommended to implement: Immediately (high priority, easy win)_

# Animation Recording & GIF Export

**Priority**: 🟡 Medium  
**Effort**: 4-6 hours  
**Status**: Documented, not implemented

---

## Overview

Record animated effects and export as GIF, MP4, or WebM for social media sharing. Captures the interactive Three.js animations in a shareable format.

### What It Does

- **Record canvas**: Capture Three.js animation frames
- **GIF export**: Animated GIF up to 10 seconds
- **Video export**: MP4/WebM with better quality
- **Customizable settings**: Duration, FPS, quality
- **Progress indicator**: Show recording status

---

## Implementation Plan

### Step 1: Add GIF Encoding Library

```bash
npm install gifencoder
npm install --save-dev @types/gifencoder
```

**Bundle Impact**: ~15KB for GIF support

---

### Step 2: Create Recording Hook

Create `src/hooks/useCanvasRecorder.ts`:

```typescript
import { useRef, useState, useCallback } from "react";
import * as THREE from "three";

export interface RecordingOptions {
  duration: number; // seconds
  fps: number;
  format: "gif" | "mp4" | "webm";
  quality: number; // 0-1
}

export const useCanvasRecorder = (renderer: THREE.WebGLRenderer | null) => {
  const [isRecording, setIsRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const gifFramesRef = useRef<ImageData[]>([]);

  const startRecording = useCallback(
    async (options: RecordingOptions) => {
      if (!renderer) return;

      setIsRecording(true);
      setProgress(0);
      chunksRef.current = [];
      gifFramesRef.current = [];

      if (options.format === "gif") {
        await recordGIF(options);
      } else {
        await recordVideo(options);
      }
    },
    [renderer]
  );

  const recordGIF = async (options: RecordingOptions) => {
    const canvas = renderer!.domElement;
    const frameCount = options.duration * options.fps;
    const frameInterval = 1000 / options.fps;

    let currentFrame = 0;

    const captureFrame = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      gifFramesRef.current.push(imageData);

      currentFrame++;
      setProgress(currentFrame / frameCount);

      if (currentFrame < frameCount) {
        setTimeout(captureFrame, frameInterval);
      } else {
        encodeGIF(options);
      }
    };

    captureFrame();
  };

  const encodeGIF = async (options: RecordingOptions) => {
    // Dynamic import to reduce bundle size
    const GIFEncoder = (await import("gifencoder")).default;
    const canvas = renderer!.domElement;

    const encoder = new GIFEncoder(canvas.width, canvas.height);
    encoder.start();
    encoder.setRepeat(0); // Loop forever
    encoder.setDelay(1000 / options.fps);
    encoder.setQuality(Math.round((1 - options.quality) * 20));

    gifFramesRef.current.forEach((imageData) => {
      encoder.addFrame(imageData.data);
    });

    encoder.finish();

    const buffer = encoder.out.getData();
    const blob = new Blob([buffer], { type: "image/gif" });

    setIsRecording(false);
    downloadBlob(blob, "japanese-mask-animation.gif");
  };

  const recordVideo = async (options: RecordingOptions) => {
    const canvas = renderer!.domElement;
    const stream = canvas.captureStream(options.fps);

    const mimeType =
      options.format === "mp4" ? "video/mp4" : "video/webm;codecs=vp9";

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: options.quality * 8000000, // Up to 8Mbps
    });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      setIsRecording(false);
      const extension = options.format === "mp4" ? "mp4" : "webm";
      downloadBlob(blob, `japanese-mask-animation.${extension}`);
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();

    // Track progress
    const startTime = Date.now();
    const duration = options.duration * 1000;

    const updateProgress = () => {
      const elapsed = Date.now() - startTime;
      setProgress(Math.min(elapsed / duration, 1));

      if (elapsed < duration) {
        requestAnimationFrame(updateProgress);
      } else {
        stopRecording();
      }
    };

    updateProgress();
  };

  const stopRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return {
    isRecording,
    progress,
    startRecording,
    stopRecording,
  };
};
```

---

### Step 3: Create Recording Controls Component

Create `src/components/RecordingControls.tsx`:

```typescript
import { useState } from "react";
import {
  useCanvasRecorder,
  RecordingOptions,
} from "../hooks/useCanvasRecorder";
import { cn } from "../utils/cn";
import * as THREE from "three";

interface RecordingControlsProps {
  renderer: THREE.WebGLRenderer | null;
}

export const RecordingControls = ({ renderer }: RecordingControlsProps) => {
  const { isRecording, progress, startRecording, stopRecording } =
    useCanvasRecorder(renderer);

  const [options, setOptions] = useState<RecordingOptions>({
    duration: 5,
    fps: 30,
    format: "gif",
    quality: 0.8,
  });

  const handleStartRecording = () => {
    startRecording(options);
  };

  return (
    <div className="p-4 bg-japanese-gray rounded-xl space-y-4">
      <h3 className="text-xl font-bold text-white">Record Animation</h3>

      {!isRecording ? (
        <>
          {/* Format Selection */}
          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Format
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["gif", "mp4", "webm"] as const).map((format) => (
                <button
                  key={format}
                  onClick={() => setOptions({ ...options, format })}
                  className={cn(
                    "px-4 py-2 rounded-lg font-bold uppercase transition-all",
                    options.format === format
                      ? "bg-japanese-red text-white"
                      : "bg-japanese-lightGray text-white hover:bg-gray-600"
                  )}
                >
                  {format}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {options.format === "gif" &&
                "Best for social media, larger file size"}
              {options.format === "mp4" && "High quality, smaller file size"}
              {options.format === "webm" && "Excellent quality, web-optimized"}
            </p>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Duration: {options.duration}s
            </label>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={options.duration}
              onChange={(e) =>
                setOptions({ ...options, duration: parseInt(e.target.value) })
              }
              className="w-full accent-japanese-red"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1s</span>
              <span>10s</span>
            </div>
          </div>

          {/* FPS */}
          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Frame Rate: {options.fps} FPS
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[15, 30, 60].map((fps) => (
                <button
                  key={fps}
                  onClick={() => setOptions({ ...options, fps })}
                  className={cn(
                    "px-4 py-2 rounded-lg font-bold transition-all",
                    options.fps === fps
                      ? "bg-japanese-red text-white"
                      : "bg-japanese-lightGray text-white hover:bg-gray-600"
                  )}
                >
                  {fps} FPS
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Higher FPS = smoother but larger file
            </p>
          </div>

          {/* Quality (only for video) */}
          {options.format !== "gif" && (
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Quality: {(options.quality * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.3"
                max="1"
                step="0.1"
                value={options.quality}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    quality: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-japanese-red"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Smaller file</span>
                <span>Better quality</span>
              </div>
            </div>
          )}

          {/* Estimated file size */}
          <div className="p-3 bg-black/30 rounded-lg">
            <p className="text-sm text-gray-300">
              <strong>Estimated size:</strong> {estimateFileSize(options)}
            </p>
          </div>

          {/* Record Button */}
          <button
            onClick={handleStartRecording}
            disabled={!renderer}
            className={cn(
              "w-full px-6 py-3 rounded-xl font-bold transition-all",
              "bg-japanese-red text-white hover:bg-japanese-darkRed",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            🔴 Start Recording
          </button>
        </>
      ) : (
        <>
          {/* Recording Progress */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-white font-medium">Recording...</span>
              <span className="text-japanese-red font-bold animate-pulse">
                {(progress * 100).toFixed(0)}%
              </span>
            </div>

            <div className="h-4 bg-black/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-japanese-red transition-all duration-300"
                style={{ width: `${progress * 100}%` }}
              />
            </div>

            <p className="text-xs text-gray-400 mt-2">
              {options.format === "gif"
                ? "Capturing frames... This may take a moment."
                : `Recording ${options.duration}s of animation...`}
            </p>
          </div>

          {/* Stop Button */}
          <button
            onClick={stopRecording}
            className="w-full px-6 py-3 rounded-xl font-bold bg-gray-700 text-white hover:bg-gray-600 transition-all"
          >
            ⏹️ Stop Recording
          </button>
        </>
      )}
    </div>
  );
};

// Helper function to estimate file size
const estimateFileSize = (options: RecordingOptions): string => {
  const { duration, fps, format, quality } = options;

  let bytes = 0;

  if (format === "gif") {
    // GIF: ~500KB per second at 640x480
    bytes = duration * 500 * 1024;
  } else {
    // Video: bitrate depends on quality
    const bitrate = quality * 8000000; // Up to 8Mbps
    bytes = (bitrate / 8) * duration;
  }

  if (bytes < 1024 * 1024) {
    return `~${(bytes / 1024).toFixed(0)} KB`;
  } else {
    return `~${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
};
```

---

### Step 4: Integrate with App

Update `src/App.tsx`:

```typescript
import { RecordingControls } from "./components/RecordingControls";

export const App = () => {
  const [renderer, setRenderer] = useState<THREE.WebGLRenderer | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <ThreeScene
          photoUrl={uploadedImage}
          maskType={selectedMask}
          effect={selectedEffect}
          onRendererReady={setRenderer}
        />
      </div>

      <div className="space-y-6">
        <EffectSelector />
        <RecordingControls renderer={renderer} />
      </div>
    </div>
  );
};
```

Update `ThreeScene.tsx` to expose renderer:

```typescript
interface ThreeSceneProps {
  // ... existing props
  onRendererReady?: (renderer: THREE.WebGLRenderer) => void;
}

export const ThreeScene = ({ onRendererReady, ...props }: ThreeSceneProps) => {
  const { gl } = useThree();

  useEffect(() => {
    if (onRendererReady) {
      onRendererReady(gl);
    }
  }, [gl, onRendererReady]);

  // ... rest of component
};
```

---

### Step 5: Add Browser Compatibility Detection

```typescript
// src/utils/recordingSupport.ts
export const checkRecordingSupport = () => {
  const support = {
    mediaRecorder: typeof MediaRecorder !== "undefined",
    captureStream: "captureStream" in HTMLCanvasElement.prototype,
    mp4: false,
    webm: false,
  };

  if (support.mediaRecorder) {
    support.mp4 = MediaRecorder.isTypeSupported("video/mp4");
    support.webm = MediaRecorder.isTypeSupported("video/webm");
  }

  return support;
};

export const getRecommendedFormat = (): "gif" | "mp4" | "webm" => {
  const support = checkRecordingSupport();

  if (support.webm) return "webm";
  if (support.mp4) return "mp4";
  return "gif";
};
```

Use in component:

```typescript
useEffect(() => {
  const support = checkRecordingSupport();

  if (!support.captureStream) {
    console.warn("Canvas recording not supported in this browser");
    setOptions((prev) => ({ ...prev, format: "gif" }));
  }
}, []);
```

---

### Step 6: Add Social Media Presets

```typescript
// src/utils/recordingPresets.ts
export interface RecordingPreset {
  id: string;
  name: string;
  description: string;
  options: RecordingOptions;
}

export const RECORDING_PRESETS: RecordingPreset[] = [
  {
    id: "instagram-story",
    name: "Instagram Story",
    description: "9:16, 5s, high quality",
    options: {
      duration: 5,
      fps: 30,
      format: "mp4",
      quality: 0.9,
    },
  },
  {
    id: "twitter-gif",
    name: "Twitter GIF",
    description: "Looping GIF, 3s",
    options: {
      duration: 3,
      fps: 30,
      format: "gif",
      quality: 0.8,
    },
  },
  {
    id: "tiktok",
    name: "TikTok",
    description: "9:16, 10s, high FPS",
    options: {
      duration: 10,
      fps: 60,
      format: "mp4",
      quality: 0.9,
    },
  },
  {
    id: "discord",
    name: "Discord",
    description: "GIF under 8MB",
    options: {
      duration: 5,
      fps: 15,
      format: "gif",
      quality: 0.6,
    },
  },
];
```

Add preset selector to `RecordingControls.tsx`:

```typescript
<div>
  <label className="block text-white text-sm font-medium mb-2">
    Quick Presets
  </label>
  <div className="grid grid-cols-2 gap-2">
    {RECORDING_PRESETS.map((preset) => (
      <button
        key={preset.id}
        onClick={() => setOptions(preset.options)}
        className="px-3 py-2 bg-japanese-lightGray text-white rounded-lg hover:bg-gray-600 transition-all text-left"
      >
        <div className="font-bold text-sm">{preset.name}</div>
        <div className="text-xs text-gray-400">{preset.description}</div>
      </button>
    ))}
  </div>
</div>
```

---

## Benefits

✅ **Shareable content** - Easy social media posting  
✅ **Showcase effects** - Capture interactive animations  
✅ **Marketing** - Users share → free promotion  
✅ **Portfolio** - Professional presentation format  
✅ **Engagement** - More reasons to use the app

---

## Challenges

⚠️ **File size** - GIFs can be very large (5-10MB+)  
⚠️ **Browser support** - MediaRecorder API not universal  
⚠️ **Performance** - Recording impacts animation smoothness  
⚠️ **Encoding time** - GIF encoding is CPU-intensive  
⚠️ **Mobile limitations** - May not work on all devices

---

## Testing Checklist

- [ ] GIF export works and loops correctly
- [ ] MP4 export works (Chrome, Edge)
- [ ] WebM export works (Firefox, Chrome)
- [ ] Progress indicator is accurate
- [ ] File sizes match estimates
- [ ] Recording doesn't crash on mobile
- [ ] Downloaded files open correctly
- [ ] Stop button works mid-recording
- [ ] Browser support detection works

---

## Platform-Specific Notes

### Chrome/Edge

- Full support for MP4 and WebM
- MediaRecorder works well

### Firefox

- WebM preferred over MP4
- GIF always works

### Safari

- Limited MediaRecorder support
- Fall back to GIF encoding

### Mobile

- May have memory constraints
- Keep duration short (3-5s max)
- Lower quality/FPS on mobile

---

## Optimization Tips

```typescript
// Reduce resolution before recording
const recordingCanvas = document.createElement("canvas");
recordingCanvas.width = Math.min(renderer.domElement.width, 720);
recordingCanvas.height = Math.min(renderer.domElement.height, 720);

// Copy frames at lower resolution
const ctx = recordingCanvas.getContext("2d")!;
ctx.drawImage(
  renderer.domElement,
  0,
  0,
  renderer.domElement.width,
  renderer.domElement.height,
  0,
  0,
  recordingCanvas.width,
  recordingCanvas.height
);
```

---

_Estimated implementation time: 4-6 hours_  
_Recommended to implement: After export functionality_

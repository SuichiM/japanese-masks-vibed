# Touch Gestures & Mobile Optimization

**Priority**: 🟡 Medium  
**Effort**: 4-5 hours  
**Status**: Documented, not implemented

---

## Overview

Enhanced gesture support for mobile devices including pinch-to-zoom, drag to reposition, and two-finger rotation for mask positioning. Provides native mobile app-like experience.

### What It Does

- **Pinch gesture**: Scale mask size
- **Drag gesture**: Move mask position
- **Two-finger rotation**: Rotate mask angle
- **Haptic feedback**: Tactile response on interactions
- **Touch-optimized UI**: Larger touch targets, better spacing

---

## Implementation Plan

### Step 1: Add Gesture Library

```bash
npm install @use-gesture/react
```

**Bundle Impact**: ~10KB (minimal)

---

### Step 2: Create Gesture Hook

Create `src/hooks/useGestures.ts`:

```typescript
import { useGesture } from "@use-gesture/react";
import { useState } from "react";
import { MaskTransform } from "../utils/faceAlignment";

export const useGestures = (
  initialTransform: MaskTransform,
  onUpdate: (transform: MaskTransform) => void
) => {
  const [transform, setTransform] = useState(initialTransform);

  const bind = useGesture(
    {
      onDrag: ({ offset: [x, y], first, last }) => {
        if (first) triggerHaptic("light");

        const newTransform = {
          ...transform,
          x: transform.x + x / 1000,
          y: transform.y + y / 1000,
        };

        setTransform(newTransform);
        if (last) onUpdate(newTransform);
      },

      onPinch: ({ offset: [scale], first, last }) => {
        if (first) triggerHaptic("medium");

        const newTransform = {
          ...transform,
          scale: Math.max(
            0.5,
            Math.min(3, initialTransform.scale * (1 + scale / 100))
          ),
        };

        setTransform(newTransform);
        if (last) onUpdate(newTransform);
      },

      onWheel: ({ offset: [, rotation], first, last }) => {
        if (first) triggerHaptic("light");

        const newTransform = {
          ...transform,
          rotation: initialTransform.rotation + rotation / 100,
        };

        setTransform(newTransform);
        if (last) onUpdate(newTransform);
      },
    },
    {
      drag: {
        from: () => [0, 0],
      },
      pinch: {
        from: () => [0, 0],
        scaleBounds: { min: 0.5, max: 3 },
      },
      wheel: {
        from: () => [0, 0],
      },
    }
  );

  return { bind, transform };
};

// Haptic feedback helper
const triggerHaptic = (type: "light" | "medium" | "heavy" = "light") => {
  if ("vibrate" in navigator) {
    const patterns = {
      light: [10],
      medium: [20],
      heavy: [30, 10, 30],
    };
    navigator.vibrate(patterns[type]);
  }
};
```

---

### Step 3: Create Gesture-Enabled Overlay

Create `src/components/GestureOverlay.tsx`:

```typescript
import { useGestures } from "../hooks/useGestures";
import { MaskTransform } from "../utils/faceAlignment";
import { cn } from "../utils/cn";

interface GestureOverlayProps {
  transform: MaskTransform;
  onTransformChange: (transform: MaskTransform) => void;
  isActive: boolean;
}

export const GestureOverlay = ({
  transform,
  onTransformChange,
  isActive,
}: GestureOverlayProps) => {
  const { bind, transform: liveTransform } = useGestures(
    transform,
    onTransformChange
  );

  if (!isActive) return null;

  return (
    <div
      {...bind()}
      className={cn(
        "absolute inset-0 z-10",
        "touch-none select-none",
        "bg-transparent"
      )}
      style={{
        touchAction: "none",
      }}
    >
      {/* Visual feedback */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-full text-sm">
        ✋ Pinch, drag, or rotate to adjust
      </div>

      {/* Transform indicator */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-lg text-xs space-y-1">
        <div>Scale: {liveTransform.scale.toFixed(2)}x</div>
        <div>
          Rotation: {((liveTransform.rotation * 180) / Math.PI).toFixed(0)}°
        </div>
      </div>
    </div>
  );
};
```

---

### Step 4: Integrate with ThreeScene

Modify `src/components/ThreeScene.tsx`:

```typescript
import { GestureOverlay } from "./GestureOverlay";

export const ThreeScene = ({
  photoUrl,
  maskType,
  effect,
  maskTransform,
  onTransformChange,
}: ThreeSceneProps & {
  onTransformChange?: (transform: MaskTransform) => void;
}) => {
  const [isGestureMode, setIsGestureMode] = useState(false);

  return (
    <div className="relative">
      {/* Three.js Canvas */}
      <div className="w-full h-[400px] md:h-[600px] bg-black rounded-xl overflow-hidden shadow-2xl">
        <Canvas camera={{ position: [0, 0, 2], fov: 50 }}>
          <SceneContent
            photoTexture={photoTexture}
            maskTexture={maskTexture}
            effect={effect}
            maskTransform={maskTransform}
          />
        </Canvas>

        {/* Gesture overlay */}
        {maskTransform && onTransformChange && (
          <GestureOverlay
            transform={maskTransform}
            onTransformChange={onTransformChange}
            isActive={isGestureMode}
          />
        )}
      </div>

      {/* Toggle gesture mode */}
      <button
        onClick={() => setIsGestureMode(!isGestureMode)}
        className={cn(
          "mt-4 px-6 py-3 rounded-xl font-bold transition-all",
          isGestureMode
            ? "bg-japanese-red text-white"
            : "bg-japanese-lightGray text-white hover:bg-gray-600"
        )}
      >
        {isGestureMode ? "✓ Gesture Mode Active" : "✋ Enable Gestures"}
      </button>
    </div>
  );
};
```

---

### Step 5: Touch-Optimized UI Components

Update button styles in Tailwind for better touch targets:

```typescript
// tailwind.config.js - add to theme.extend
module.exports = {
  theme: {
    extend: {
      spacing: {
        touch: "44px", // Minimum touch target size
      },
    },
  },
};
```

Update all interactive elements:

```typescript
// Minimum 44x44px touch targets
<button className="min-h-[44px] min-w-[44px] touch-manipulation active:scale-95">
  Click Me
</button>

// Larger gaps on mobile
<div className="flex gap-2 md:gap-4">
  <button>Button 1</button>
  <button>Button 2</button>
</div>

// Prevent double-tap zoom
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
```

---

### Step 6: Add Tutorial Overlay

Create `src/components/GestureTutorial.tsx`:

```typescript
import { useState, useEffect } from "react";

export const GestureTutorial = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Show tutorial on first visit
    const hasSeenTutorial = localStorage.getItem("hasSeenGestureTutorial");
    if (!hasSeenTutorial) {
      setShow(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem("hasSeenGestureTutorial", "true");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md">
        <h3 className="text-xl font-bold mb-4">How to Use Gestures</h3>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="text-4xl">👆</div>
            <div>
              <h4 className="font-semibold">Drag</h4>
              <p className="text-sm text-gray-600">Move mask position</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-4xl">🤏</div>
            <div>
              <h4 className="font-semibold">Pinch</h4>
              <p className="text-sm text-gray-600">Scale mask size</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-4xl">🔄</div>
            <div>
              <h4 className="font-semibold">Two-finger rotate</h4>
              <p className="text-sm text-gray-600">Rotate mask angle</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleDismiss}
          className="mt-6 w-full px-6 py-3 bg-japanese-red text-white rounded-xl font-bold"
        >
          Got it!
        </button>
      </div>
    </div>
  );
};
```

---

### Step 7: Prevent Scroll on Gesture

```typescript
// In GestureOverlay or parent component
useEffect(() => {
  if (isGestureMode) {
    // Prevent scroll on mobile when gesturing
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    return () => {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    };
  }
}, [isGestureMode]);
```

---

## Benefits

✅ **Native app feel** - Professional mobile experience  
✅ **Intuitive controls** - Natural gesture interactions  
✅ **Precise positioning** - Better than slider controls  
✅ **Accessibility** - Haptic feedback for visually impaired  
✅ **Engagement** - Interactive and fun to use

---

## Challenges

⚠️ **Gesture conflicts** - May interfere with browser gestures  
⚠️ **Performance** - High-frequency updates on low-end devices  
⚠️ **Testing complexity** - Need real devices to test properly  
⚠️ **Safari quirks** - iOS has unique touch event handling  
⚠️ **Accidental triggers** - Users may activate unintentionally

---

## Testing Checklist

- [ ] Pinch gesture works on iOS
- [ ] Pinch gesture works on Android
- [ ] Drag doesn't trigger browser scroll
- [ ] Two-finger rotation feels natural
- [ ] Haptic feedback works (if device supports)
- [ ] Touch targets are at least 44x44px
- [ ] No conflicts with effect interactions
- [ ] Tutorial shows on first use
- [ ] Gesture mode can be disabled

---

## Platform-Specific Notes

### iOS

```typescript
// Prevent elastic scrolling
document.body.style.position = "fixed";
document.body.style.width = "100%";
```

### Android

```typescript
// Prevent overscroll glow
<style>
  body {
    overscroll-behavior: none;
  }
</style>
```

---

_Estimated implementation time: 4-5 hours_  
_Recommended to implement: After face detection and export_

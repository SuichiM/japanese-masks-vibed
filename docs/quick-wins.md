# Quick Wins & Polish

**Priority**: 🟢 High  
**Effort**: 2-3 hours  
**Status**: Documented, not implemented

---

## Overview

Small enhancements that significantly improve user experience without major effort. These are "bang for your buck" improvements that can be implemented quickly.

---

## 1. Keyboard Shortcuts

**Effort**: 30 minutes

### Implementation

Create `src/hooks/useKeyboardShortcuts.ts`:

```typescript
import { useEffect } from "react";

interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  action: () => void;
  description: string;
}

export const useKeyboardShortcuts = (shortcuts: KeyboardShortcut[]) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      shortcuts.forEach((shortcut) => {
        const ctrlMatch = shortcut.ctrl
          ? e.ctrlKey || e.metaKey
          : !e.ctrlKey && !e.metaKey;
        const altMatch = shortcut.alt ? e.altKey : !e.altKey;
        const shiftMatch = shortcut.shift ? e.shiftKey : !e.shiftKey;

        if (
          e.key.toLowerCase() === shortcut.key.toLowerCase() &&
          ctrlMatch &&
          altMatch &&
          shiftMatch
        ) {
          e.preventDefault();
          shortcut.action();
        }
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
};
```

Use in `App.tsx`:

```typescript
useKeyboardShortcuts([
  { key: "r", action: handleReset, description: "Reset app" },
  { key: "s", ctrl: true, action: handleExport, description: "Save image" },
  {
    key: "ArrowLeft",
    action: () => cycleMask(-1),
    description: "Previous mask",
  },
  { key: "ArrowRight", action: () => cycleMask(1), description: "Next mask" },
  { key: "1", action: () => setEffect("mouseReveal"), description: "Effect 1" },
  {
    key: "2",
    action: () => setEffect("circleReveal"),
    description: "Effect 2",
  },
  { key: "h", shift: true, action: toggleHelp, description: "Show shortcuts" },
]);
```

---

## 2. Help Overlay

**Effort**: 45 minutes

Create `src/components/HelpOverlay.tsx`:

```typescript
import { cn } from "../utils/cn";

interface HelpOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpOverlay = ({ isOpen, onClose }: HelpOverlayProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          {/* Navigation */}
          <div>
            <h3 className="font-bold text-lg mb-3">Navigation</h3>
            <div className="space-y-2">
              <ShortcutRow shortcut="R" description="Reset app" />
              <ShortcutRow shortcut="← →" description="Cycle through masks" />
              <ShortcutRow shortcut="1-9" description="Select effect" />
            </div>
          </div>

          {/* Actions */}
          <div>
            <h3 className="font-bold text-lg mb-3">Actions</h3>
            <div className="space-y-2">
              <ShortcutRow shortcut="Ctrl + S" description="Save image" />
              <ShortcutRow
                shortcut="Ctrl + C"
                description="Copy to clipboard"
              />
              <ShortcutRow
                shortcut="Space"
                description="Toggle effect animation"
              />
            </div>
          </div>

          {/* Help */}
          <div>
            <h3 className="font-bold text-lg mb-3">Help</h3>
            <div className="space-y-2">
              <ShortcutRow
                shortcut="Shift + H"
                description="Toggle this help"
              />
              <ShortcutRow shortcut="Esc" description="Close overlays" />
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t text-sm text-gray-600">
          <p>
            💡 Tip: Press{" "}
            <kbd className="px-2 py-1 bg-gray-200 rounded">Shift + H</kbd>{" "}
            anytime to see shortcuts
          </p>
        </div>
      </div>
    </div>
  );
};

const ShortcutRow = ({
  shortcut,
  description,
}: {
  shortcut: string;
  description: string;
}) => (
  <div className="flex items-center justify-between">
    <span className="text-gray-700">{description}</span>
    <kbd className="px-3 py-1 bg-gray-200 rounded font-mono text-sm">
      {shortcut}
    </kbd>
  </div>
);
```

---

## 3. Loading States

**Effort**: 30 minutes

Create `src/components/LoadingSpinner.tsx`:

```typescript
import { cn } from "../utils/cn";

interface LoadingSpinnerProps {
  message?: string;
  className?: string;
}

export const LoadingSpinner = ({ message, className }: LoadingSpinnerProps) => (
  <div
    className={cn("flex flex-col items-center justify-center p-8", className)}
  >
    <div className="relative">
      {/* Spinning mask icon */}
      <div className="w-16 h-16 border-4 border-japanese-red/20 border-t-japanese-red rounded-full animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center text-2xl">
        🎭
      </div>
    </div>

    {message && (
      <p className="mt-4 text-white text-sm animate-pulse">{message}</p>
    )}
  </div>
);
```

Use throughout app:

```typescript
{
  isLoadingTextures && <LoadingSpinner message="Loading mask..." />;
}
{
  isProcessingImage && <LoadingSpinner message="Processing image..." />;
}
{
  isExporting && <LoadingSpinner message="Exporting..." />;
}
```

---

## 4. Error Boundaries

**Effort**: 45 minutes

Create `src/components/ErrorBoundary.tsx`:

```typescript
import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="min-h-screen bg-japanese-black flex items-center justify-center p-4">
            <div className="bg-japanese-gray rounded-xl p-8 max-w-md text-center">
              <div className="text-6xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Oops! Something went wrong
              </h2>
              <p className="text-gray-400 mb-6">
                {this.state.error?.message || "An unexpected error occurred"}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-japanese-red text-white rounded-xl font-bold hover:bg-japanese-darkRed transition-all"
              >
                Reload App
              </button>
            </div>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
```

Wrap app in `main.tsx`:

```typescript
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

---

## 5. Toast Notifications

**Effort**: 45 minutes

```bash
npm install react-hot-toast
```

Setup in `App.tsx`:

```typescript
import { Toaster, toast } from "react-hot-toast";

export const App = () => (
  <>
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: "#1a1a1a",
          color: "#fff",
          border: "1px solid #d32f2f",
        },
        success: {
          iconTheme: {
            primary: "#d32f2f",
            secondary: "#fff",
          },
        },
      }}
    />
    {/* Rest of app */}
  </>
);
```

Use throughout:

```typescript
toast.success("Image saved!");
toast.error("Failed to load mask");
toast.loading("Processing...");
```

---

## 6. Animation Polish

**Effort**: 30 minutes

Add to `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      animation: {
        "fade-in": "fadeIn 0.3s ease-in",
        "slide-up": "slideUp 0.4s ease-out",
        "scale-in": "scaleIn 0.2s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.9)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
    },
  },
};
```

Apply to components:

```typescript
<div className="animate-fade-in">...</div>
<div className="animate-slide-up">...</div>
<button className="hover:scale-105 active:scale-95 transition-transform">...</button>
```

---

## 7. Local Storage Persistence

**Effort**: 30 minutes

Create `src/hooks/useLocalStorage.ts`:

```typescript
import { useState, useEffect } from "react";

export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error loading ${key} from localStorage:`, error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.warn(`Error saving ${key} to localStorage:`, error);
    }
  };

  return [storedValue, setValue] as const;
};
```

Use for preferences:

```typescript
const [lastMask, setLastMask] = useLocalStorage<MaskType | null>(
  "lastMask",
  null
);
const [lastEffect, setLastEffect] = useLocalStorage<EffectType>(
  "lastEffect",
  "mouseReveal"
);
const [hasSeenTutorial, setHasSeenTutorial] = useLocalStorage(
  "hasSeenTutorial",
  false
);
```

---

## 8. Copy to Clipboard

**Effort**: 20 minutes

Add to export functionality:

```typescript
const copyToClipboard = async () => {
  try {
    const blob = await canvasToBlob(renderer.domElement);
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    toast.success("Copied to clipboard!");
  } catch (error) {
    console.error("Copy failed:", error);
    toast.error("Failed to copy");
  }
};
```

Add button:

```typescript
<button onClick={copyToClipboard}>📋 Copy</button>
```

---

## 9. Image Comparison Slider

**Effort**: 1 hour

Show before/after:

```typescript
const [comparisonPosition, setComparisonPosition] = useState(0.5);

<div className="relative">
  <Canvas>{/* Photo only (before) */}</Canvas>

  <div
    className="absolute inset-0 overflow-hidden"
    style={{ clipPath: `inset(0 ${(1 - comparisonPosition) * 100}% 0 0)` }}
  >
    <Canvas>{/* Photo + mask (after) */}</Canvas>
  </div>

  <input
    type="range"
    min="0"
    max="1"
    step="0.01"
    value={comparisonPosition}
    onChange={(e) => setComparisonPosition(parseFloat(e.target.value))}
    className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-1/2"
  />
</div>;
```

---

## 10. Share Button (Web Share API)

**Effort**: 20 minutes

```typescript
const handleShare = async () => {
  if (!navigator.share) {
    toast.error("Sharing not supported");
    return;
  }

  try {
    const blob = await canvasToBlob(renderer.domElement);
    const file = new File([blob], "japanese-mask.png", { type: "image/png" });

    await navigator.share({
      title: "My Japanese Mask",
      text: "Check out my masked photo!",
      files: [file],
    });

    toast.success("Shared!");
  } catch (error) {
    console.error("Share failed:", error);
  }
};
```

---

## Quick Implementation Checklist

- [ ] Keyboard shortcuts added
- [ ] Help overlay implemented
- [ ] Loading spinners everywhere
- [ ] Error boundary wraps app
- [ ] Toast notifications working
- [ ] Smooth animations on transitions
- [ ] Local storage saves preferences
- [ ] Copy to clipboard works
- [ ] Image comparison slider (optional)
- [ ] Share button functional (mobile)

---

## Benefits Summary

✅ **Professional feel** - Small details matter  
✅ **Better UX** - Smoother, more intuitive  
✅ **Error resilience** - Graceful failure handling  
✅ **User convenience** - Shortcuts & persistence  
✅ **Social sharing** - Easy content distribution

---

## Total Estimated Time

**2-3 hours** for all 10 features

Each can be implemented independently, so you can cherry-pick the most valuable ones first.

---

_Recommended to implement: ASAP - high impact for low effort_

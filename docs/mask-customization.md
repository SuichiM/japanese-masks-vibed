# Mask Customization

**Priority**: 🟢 High  
**Effort**: 3-4 hours  
**Status**: Documented, not implemented

---

## Overview

Real-time visual customization of mask appearance including color tinting, opacity control, blend modes, and decorative elements. Allows users to personalize their masked photos beyond preset options.

### What It Does

- **Color tinting**: Apply color filters to masks
- **Opacity control**: Adjust mask transparency
- **Blend modes**: Multiply, screen, overlay effects
- **Decorative elements**: Add patterns, textures, borders
- **Preset styles**: Quick access to popular combinations

---

## Implementation Plan

### Step 1: Add Color Picker Library

```bash
npm install react-colorful
```

**Bundle Impact**: ~3KB (very small)

---

### Step 2: Create Customization Component

Create `src/components/MaskCustomization.tsx`:

```typescript
import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import { cn } from "../utils/cn";

export interface MaskCustomization {
  tintColor: string;
  opacity: number;
  blendMode: BlendMode;
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
}

export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "darken"
  | "lighten";

const DEFAULT_CUSTOMIZATION: MaskCustomization = {
  tintColor: "#ffffff",
  opacity: 1.0,
  blendMode: "normal",
  borderEnabled: false,
  borderColor: "#d32f2f",
  borderWidth: 2,
};

interface MaskCustomizationProps {
  value: MaskCustomization;
  onChange: (customization: MaskCustomization) => void;
}

export const MaskCustomization = ({
  value,
  onChange,
}: MaskCustomizationProps) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBorderPicker, setShowBorderPicker] = useState(false);

  const updateValue = (partial: Partial<MaskCustomization>) => {
    onChange({ ...value, ...partial });
  };

  return (
    <div className="space-y-6 p-4 bg-japanese-gray rounded-xl">
      <h3 className="text-xl font-bold text-white mb-4">Customize Mask</h3>

      {/* Tint Color */}
      <div>
        <label className="block text-white text-sm font-medium mb-2">
          Tint Color
        </label>
        <div className="relative">
          <button
            onClick={() => setShowColorPicker(!showColorPicker)}
            className="w-full h-12 rounded-lg border-2 border-white/20 flex items-center justify-between px-4"
            style={{ backgroundColor: value.tintColor }}
          >
            <span className="text-white font-mono text-sm drop-shadow">
              {value.tintColor}
            </span>
          </button>

          {showColorPicker && (
            <div className="absolute z-50 mt-2">
              <div
                className="fixed inset-0"
                onClick={() => setShowColorPicker(false)}
              />
              <div className="relative">
                <HexColorPicker
                  color={value.tintColor}
                  onChange={(color) => updateValue({ tintColor: color })}
                />
              </div>
            </div>
          )}
        </div>

        {/* Quick presets */}
        <div className="flex gap-2 mt-2">
          {["#ffffff", "#d32f2f", "#ffd700", "#4a90e2", "#8e44ad"].map(
            (color) => (
              <button
                key={color}
                onClick={() => updateValue({ tintColor: color })}
                className={cn(
                  "w-10 h-10 rounded-lg border-2",
                  value.tintColor === color ? "border-white" : "border-white/20"
                )}
                style={{ backgroundColor: color }}
              />
            )
          )}
        </div>
      </div>

      {/* Opacity */}
      <div>
        <label className="block text-white text-sm font-medium mb-2">
          Opacity: {(value.opacity * 100).toFixed(0)}%
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={value.opacity}
          onChange={(e) => updateValue({ opacity: parseFloat(e.target.value) })}
          className="w-full accent-japanese-red"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Transparent</span>
          <span>Opaque</span>
        </div>
      </div>

      {/* Blend Mode */}
      <div>
        <label className="block text-white text-sm font-medium mb-2">
          Blend Mode
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              "normal",
              "multiply",
              "screen",
              "overlay",
              "darken",
              "lighten",
            ] as BlendMode[]
          ).map((mode) => (
            <button
              key={mode}
              onClick={() => updateValue({ blendMode: mode })}
              className={cn(
                "px-4 py-2 rounded-lg font-medium capitalize transition-all",
                value.blendMode === mode
                  ? "bg-japanese-red text-white"
                  : "bg-japanese-lightGray text-white hover:bg-gray-600"
              )}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Border */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-white text-sm font-medium">
            Decorative Border
          </label>
          <button
            onClick={() => updateValue({ borderEnabled: !value.borderEnabled })}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-bold transition-all",
              value.borderEnabled
                ? "bg-japanese-red text-white"
                : "bg-japanese-lightGray text-white"
            )}
          >
            {value.borderEnabled ? "ON" : "OFF"}
          </button>
        </div>

        {value.borderEnabled && (
          <div className="space-y-3 mt-3 pl-4 border-l-2 border-japanese-red">
            {/* Border Color */}
            <div className="relative">
              <button
                onClick={() => setShowBorderPicker(!showBorderPicker)}
                className="w-full h-10 rounded-lg border-2 border-white/20"
                style={{ backgroundColor: value.borderColor }}
              />

              {showBorderPicker && (
                <div className="absolute z-50 mt-2">
                  <div
                    className="fixed inset-0"
                    onClick={() => setShowBorderPicker(false)}
                  />
                  <div className="relative">
                    <HexColorPicker
                      color={value.borderColor}
                      onChange={(color) => updateValue({ borderColor: color })}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Border Width */}
            <div>
              <label className="block text-white text-xs mb-1">
                Width: {value.borderWidth}px
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={value.borderWidth}
                onChange={(e) =>
                  updateValue({ borderWidth: parseInt(e.target.value) })
                }
                className="w-full accent-japanese-red"
              />
            </div>
          </div>
        )}
      </div>

      {/* Reset Button */}
      <button
        onClick={() => onChange(DEFAULT_CUSTOMIZATION)}
        className="w-full px-4 py-2 bg-japanese-lightGray text-white rounded-lg hover:bg-gray-600 transition-all"
      >
        Reset to Default
      </button>
    </div>
  );
};

export { DEFAULT_CUSTOMIZATION };
```

---

### Step 3: Update Shader to Support Customization

Modify mask shader to apply customization:

Create `src/shaders/maskWithCustomization.ts`:

```typescript
export const maskWithCustomizationFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform vec3 uTintColor;
  uniform float uOpacity;
  uniform int uBlendMode;
  uniform bool uBorderEnabled;
  uniform vec3 uBorderColor;
  uniform float uBorderWidth;
  
  varying vec2 vUv;
  
  // Blend mode functions
  vec3 blendMultiply(vec3 base, vec3 blend) {
    return base * blend;
  }
  
  vec3 blendScreen(vec3 base, vec3 blend) {
    return 1.0 - (1.0 - base) * (1.0 - blend);
  }
  
  vec3 blendOverlay(vec3 base, vec3 blend) {
    return mix(
      2.0 * base * blend,
      1.0 - 2.0 * (1.0 - base) * (1.0 - blend),
      step(0.5, base)
    );
  }
  
  vec3 blendDarken(vec3 base, vec3 blend) {
    return min(base, blend);
  }
  
  vec3 blendLighten(vec3 base, vec3 blend) {
    return max(base, blend);
  }
  
  void main() {
    vec4 photo = texture2D(uPhotoTexture, vUv);
    vec4 mask = texture2D(uMaskTexture, vUv);
    
    // Apply tint to mask
    vec3 tintedMask = mask.rgb * uTintColor;
    
    // Apply blend mode
    vec3 blended = photo.rgb;
    if (uBlendMode == 1) { // multiply
      blended = blendMultiply(photo.rgb, tintedMask);
    } else if (uBlendMode == 2) { // screen
      blended = blendScreen(photo.rgb, tintedMask);
    } else if (uBlendMode == 3) { // overlay
      blended = blendOverlay(photo.rgb, tintedMask);
    } else if (uBlendMode == 4) { // darken
      blended = blendDarken(photo.rgb, tintedMask);
    } else if (uBlendMode == 5) { // lighten
      blended = blendLighten(photo.rgb, tintedMask);
    } else { // normal
      blended = mix(photo.rgb, tintedMask, mask.a * uOpacity);
    }
    
    // Add border if enabled
    if (uBorderEnabled) {
      float borderMask = 0.0;
      float borderThreshold = 0.1;
      
      // Detect edge of mask using gradient
      float dx = abs(dFdx(mask.a));
      float dy = abs(dFdy(mask.a));
      float gradient = max(dx, dy);
      
      if (gradient > borderThreshold) {
        borderMask = smoothstep(borderThreshold, borderThreshold * 2.0, gradient);
      }
      
      blended = mix(blended, uBorderColor, borderMask);
    }
    
    gl_FragColor = vec4(blended, 1.0);
  }
`;
```

---

### Step 4: Integrate with ThreeScene

Update `src/components/ThreeScene.tsx`:

```typescript
import { MaskCustomization, DEFAULT_CUSTOMIZATION } from "./MaskCustomization";

export const ThreeScene = ({
  photoUrl,
  maskType,
  effect,
  customization = DEFAULT_CUSTOMIZATION,
}: ThreeSceneProps & {
  customization?: MaskCustomization;
}) => {
  // ... existing texture loading code

  const shaderConfig = useMemo(() => {
    if (!photoTexture || !maskTexture) return null;

    const baseUniforms = {
      uPhotoTexture: { value: photoTexture },
      uMaskTexture: { value: maskTexture },
      uTintColor: {
        value: new THREE.Color(customization.tintColor),
      },
      uOpacity: { value: customization.opacity },
      uBlendMode: {
        value: {
          normal: 0,
          multiply: 1,
          screen: 2,
          overlay: 3,
          darken: 4,
          lighten: 5,
        }[customization.blendMode],
      },
      uBorderEnabled: { value: customization.borderEnabled },
      uBorderColor: {
        value: new THREE.Color(customization.borderColor),
      },
      uBorderWidth: { value: customization.borderWidth / 100 },
    };

    // ... rest of shader config logic
  }, [photoTexture, maskTexture, effect, customization]);

  // Update uniforms when customization changes
  useEffect(() => {
    if (!meshRef.current) return;

    const material = meshRef.current.material as THREE.ShaderMaterial;
    material.uniforms.uTintColor.value = new THREE.Color(
      customization.tintColor
    );
    material.uniforms.uOpacity.value = customization.opacity;
    material.uniforms.uBlendMode.value = {
      normal: 0,
      multiply: 1,
      screen: 2,
      overlay: 3,
      darken: 4,
      lighten: 5,
    }[customization.blendMode];
    material.uniforms.uBorderEnabled.value = customization.borderEnabled;
    material.uniforms.uBorderColor.value = new THREE.Color(
      customization.borderColor
    );
    material.uniforms.uBorderWidth.value = customization.borderWidth / 100;
  }, [customization]);

  // ... rest of component
};
```

---

### Step 5: Add to Main App Flow

Update `src/App.tsx`:

```typescript
import {
  MaskCustomization,
  DEFAULT_CUSTOMIZATION,
} from "./components/MaskCustomization";

export const App = () => {
  const [customization, setCustomization] = useState<MaskCustomization>(
    DEFAULT_CUSTOMIZATION
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main scene - 2 columns */}
      <div className="lg:col-span-2">
        <ThreeScene
          photoUrl={uploadedImage}
          maskType={selectedMask}
          effect={selectedEffect}
          customization={customization}
        />
      </div>

      {/* Sidebar controls - 1 column */}
      <div className="space-y-6">
        <EffectSelector
          selectedEffect={selectedEffect}
          onSelectEffect={setSelectedEffect}
        />

        <MaskCustomization value={customization} onChange={setCustomization} />
      </div>
    </div>
  );
};
```

---

### Step 6: Add Preset Styles

Create `src/utils/maskPresets.ts`:

```typescript
import { MaskCustomization } from "../components/MaskCustomization";

export interface MaskPreset {
  id: string;
  name: string;
  description: string;
  customization: MaskCustomization;
}

export const MASK_PRESETS: MaskPreset[] = [
  {
    id: "classic",
    name: "Classic",
    description: "Traditional Japanese look",
    customization: {
      tintColor: "#ffffff",
      opacity: 1.0,
      blendMode: "normal",
      borderEnabled: false,
      borderColor: "#d32f2f",
      borderWidth: 2,
    },
  },
  {
    id: "golden",
    name: "Golden",
    description: "Luxurious gold tint",
    customization: {
      tintColor: "#ffd700",
      opacity: 0.9,
      blendMode: "screen",
      borderEnabled: true,
      borderColor: "#ff8c00",
      borderWidth: 3,
    },
  },
  {
    id: "mystic",
    name: "Mystic",
    description: "Purple and mysterious",
    customization: {
      tintColor: "#8e44ad",
      opacity: 0.85,
      blendMode: "overlay",
      borderEnabled: true,
      borderColor: "#9b59b6",
      borderWidth: 4,
    },
  },
  {
    id: "fire",
    name: "Fire",
    description: "Intense red energy",
    customization: {
      tintColor: "#ff4444",
      opacity: 0.95,
      blendMode: "screen",
      borderEnabled: true,
      borderColor: "#ff0000",
      borderWidth: 5,
    },
  },
  {
    id: "ice",
    name: "Ice",
    description: "Cool blue frost",
    customization: {
      tintColor: "#4a90e2",
      opacity: 0.8,
      blendMode: "multiply",
      borderEnabled: true,
      borderColor: "#00bfff",
      borderWidth: 3,
    },
  },
  {
    id: "ghost",
    name: "Ghost",
    description: "Ethereal transparency",
    customization: {
      tintColor: "#e0e0e0",
      opacity: 0.5,
      blendMode: "normal",
      borderEnabled: false,
      borderColor: "#ffffff",
      borderWidth: 1,
    },
  },
];
```

Add preset selector to `MaskCustomization.tsx`:

```typescript
<div className="mb-4">
  <label className="block text-white text-sm font-medium mb-2">
    Quick Presets
  </label>
  <div className="grid grid-cols-2 gap-2">
    {MASK_PRESETS.map((preset) => (
      <button
        key={preset.id}
        onClick={() => onChange(preset.customization)}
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

✅ **Creative freedom** - Users personalize their photos  
✅ **Enhanced engagement** - More time spent customizing  
✅ **Shareable content** - Unique results worth sharing  
✅ **Professional look** - Advanced editing capabilities  
✅ **Easy to use** - Intuitive controls with presets

---

## Challenges

⚠️ **Shader complexity** - More complex fragment shaders  
⚠️ **Performance impact** - Real-time updates on every change  
⚠️ **Color picker UI** - Mobile-friendly color selection  
⚠️ **Preset management** - Storing user-created presets  
⚠️ **Border detection** - Edge detection can be inconsistent

---

## Testing Checklist

- [ ] Color picker works on mobile/desktop
- [ ] Opacity slider updates in real-time
- [ ] All blend modes render correctly
- [ ] Border appears on mask edges
- [ ] Presets apply instantly
- [ ] Reset button works
- [ ] No performance issues with updates
- [ ] Customization persists during effect changes

---

_Estimated implementation time: 3-4 hours_  
_Recommended to implement: High priority - adds significant value_

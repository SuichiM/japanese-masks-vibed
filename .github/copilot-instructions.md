# Japanese Masks Vibe - AI Coding Instructions

## Project Overview

Interactive Three.js application for overlaying traditional Japanese masks on portrait photos with WebGL-powered reveal effects. Built with React + TypeScript + Vite + React Three Fiber + Tailwind CSS.

**Core Concept**: User uploads/captures photo → selects Japanese mask → experiences interactive WebGL effects revealing photo through mask.

## Architecture

### Application Flow

```
ImageUploader → MaskSelector → ThreeScene + EffectSelector
     ↓              ↓                    ↓
  uploads/       chooses mask      applies shaders
  captures       (6 options)       (10 effects)
```

### State Management

- **Local component state** via `useState` - no global store needed
- **App.tsx** holds top-level state:
  - `uploadedImage: string | null` - base64 photo data
  - `selectedMask: MaskType | null` - currently selected mask
  - `selectedEffect: EffectType` - active shader effect

### Key Components

**ImageUploader** (`src/components/ImageUploader.tsx`)

- Dual mode: file upload OR webcam capture
- Uses `useImageCapture` hook for camera access
- Canvas-based face alignment guide (oval + corner markers)
- Client-side image resizing (max 1920x1080, JPEG 92% quality)
- Pattern: Show guide → user confirms → emit base64 to parent

**MaskSelector** (`src/components/MaskSelector.tsx`)

- Grid of 6 traditional Japanese masks (Hannya, Kitsune, Oni, Tengu, Okame, Hyottoko)
- Currently using placeholder gradients (letter initial)
- Future: Replace with actual mask PNGs in `/public/masks/`
- Mobile-first: 2 cols mobile, 3 cols desktop

**EffectSelector** (`src/components/EffectSelector.tsx`)

- 10 effects split into categories:
  - **Interactive** (3): mouseReveal, circleReveal, rippleDistortion
  - **Auto** (7): fadeTransition, wipeReveal, diagonalWipe, pixelateDissolve, radialWipe, zoomReveal, glitchTransition
- Grid layout adapts to screen size

**ThreeScene** (`src/components/ThreeScene.tsx`)

- **Most complex component** - handles all rendering logic
- Loads photo and mask as Three.js textures
- Dynamically creates shader materials based on selected effect
- Manages mouse/click events for interactive effects
- Animation loop via `useFrame` hook updates shader uniforms

### Shader System

**Pattern**: Each effect = vertex shader + fragment shader + uniforms

**Vertex Shader** (standard across all effects):

```glsl
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
```

**Fragment Shader**: Blends `uPhotoTexture` and `uMaskTexture` based on effect logic

- Access textures: `texture2D(uPhotoTexture, vUv)`
- UV coordinates: (0,0) bottom-left, (1,1) top-right
- Return: `gl_FragColor = vec4(r, g, b, a)`

**Uniforms** (CPU → GPU communication):

```typescript
{
  uPhotoTexture: { value: photoTexture },
  uMaskTexture: { value: maskTexture },
  // Effect-specific params (mouse position, progress, etc.)
}
```

**Update Pattern** in `useFrame`:

```typescript
const material = meshRef.current.material as THREE.ShaderMaterial;
material.uniforms.uProgress.value = newValue;
```

### Effect Implementation Guide

**Interactive Effects** (mouse/click driven):

1. Listen to DOM events on canvas
2. Convert screen coords to UV space (0-1)
3. Store in state (`mousePos`, `clickPos`)
4. Pass to uniforms
5. Shader calculates distance and blends accordingly

**Auto Effects** (time-based):

1. Track time in `useFrame` with delta accumulation
2. Use sin/cos for smooth looping animations
3. Update progress uniforms each frame
4. Shader blends based on progress value

## Development Patterns

### Adding New Effects

1. **Create shader file** `src/shaders/myEffect.ts`:

```typescript
export const myEffectVertexShader = `...`;
export const myEffectFragmentShader = `...`;
```

2. **Add to types** `src/types/index.ts`:

```typescript
export type EffectType = ... | 'myEffect';
```

3. **Update ThreeScene** uniforms useMemo:

```typescript
case 'myEffect':
  return {
    vertexShader: myEffectVertexShader,
    fragmentShader: myEffectFragmentShader,
    uniforms: {
      ...baseUniforms,
      uMyParam: { value: 0 },
    },
  };
```

4. **Add animation logic** in `useFrame`:

```typescript
case 'myEffect':
  material.uniforms.uMyParam.value = computeValue();
  break;
```

5. **Update EffectSelector** `src/components/EffectSelector.tsx`:

```typescript
const EFFECTS: Effect[] = [
  ...,
  { id: 'myEffect', name: 'My Effect', description: '...', category: 'auto' }
];
```

### Texture Loading Pattern

```typescript
const loader = new THREE.TextureLoader();
loader.load(imageUrl, (texture) => {
  texture.minFilter = THREE.LinearFilter; // Smooth scaling
  texture.magFilter = THREE.LinearFilter;
  setPhotoTexture(texture);
});
```

**Critical**: Set filters BEFORE using texture to avoid mipmapping issues.

### Canvas Image Processing

Use `imageProcessing.ts` utilities:

- `loadImage(url)` - Promise-based image loading
- `resizeImage(img, maxW, maxH)` - Maintain aspect ratio
- `drawGuideOverlay(canvas, img)` - Face alignment guide

Always set `img.crossOrigin = 'anonymous'` for external URLs.

### Event Handling in Three.js

```typescript
useEffect(() => {
  const handleMouseMove = (e: MouseEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1 - (e.clientY - rect.top) / rect.height; // Flip Y
    setMousePos(new THREE.Vector2(x, y));
  };

  gl.domElement.addEventListener("mousemove", handleMouseMove);
  return () => gl.domElement.removeEventListener("mousemove", handleMouseMove);
}, [gl, effect]);
```

**Note**: Three.js Y-axis is inverted vs DOM (0 at bottom).

## Mobile-First Styling

Using Tailwind CSS with responsive breakpoints:

- Base styles: Mobile (<640px)
- `sm:` - Small tablets (≥640px)
- `md:` - Tablets/small laptops (≥768px)
- `lg:` - Desktops (≥1024px)
- `xl:` - Large screens (≥1280px)

**Pattern**: Always define mobile first, then override with breakpoints

```tsx
className = "text-base md:text-xl lg:text-2xl";
```

### Custom Colors

Tailwind config defines `japanese-*` colors:

- `japanese-red`: #d32f2f (primary accent)
- `japanese-darkRed`: #b71c1c (hover states)
- `japanese-lightRed`: #e57373 (lighter variant)
- `japanese-black`: #0d0d0d (backgrounds)
- `japanese-gray`: #1a1a1a (secondary backgrounds)
- `japanese-lightGray`: #424242 (tertiary elements)

### Utility Helper

`cn()` function in `src/utils/cn.ts` merges Tailwind classes with conflict resolution:

```typescript
className={cn(
  "base-class",
  condition && "conditional-class",
  "override-class"
)}
```

## Build & Run

```bash
npm install          # Install all dependencies
npm run dev          # Dev server on :3000 with HMR
npm run build        # TypeScript check + production build
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

**Dev Server**: Vite with hot module replacement - save files for instant updates.

## Common Patterns

### Conditional Rendering Flow

```typescript
{
  !uploadedImage ? (
    <ImageUploader />
  ) : !selectedMask ? (
    <MaskSelector />
  ) : (
    <ThreeScene />
  );
}
```

### Asset Loading States

Always show loading indicator while async operations complete:

```typescript
if (!photoTexture || !maskTexture) {
  return <LoadingSpinner />;
}
```

### Reset State Pattern

```typescript
const handleReset = () => {
  setUploadedImage(null);
  setSelectedMask(null);
  setSelectedEffect("mouseReveal");
};
```

## Browser APIs

### Camera Access

```typescript
navigator.mediaDevices.getUserMedia({
  video: { facingMode: "user", width: 1280, height: 720 },
});
```

- Requires HTTPS in production (or localhost)
- Always handle permission errors gracefully
- Clean up stream: `stream.getTracks().forEach(track => track.stop())`

### Canvas API

Used for:

- Image resizing/optimization
- Face guide overlays
- Mask texture generation (placeholders)

Pattern:

```typescript
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
// ... draw operations
const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
```

## Performance Considerations

- **Texture size**: Limit to 1920x1080 to avoid memory issues
- **Shader complexity**: Keep fragment shader operations minimal (runs per pixel)
- **Event throttling**: Mouse events fire rapidly - consider debouncing if needed
- **Texture filters**: Use `LinearFilter` to avoid expensive mipmapping

## Troubleshooting

### Camera Not Working

- Check browser permissions (chrome://settings/content/camera)
- Verify HTTPS (required in production)
- Test in different browser (Safari, Firefox, Chrome)

### Shader Compilation Errors

- Check browser console for WebGL errors
- Validate GLSL syntax (no missing semicolons)
- Ensure uniforms match between CPU/GPU
- Test with simpler shader to isolate issue

### Texture Not Loading

- Verify image path (relative to public folder)
- Check CORS headers for external images
- Ensure texture filters are set

### Performance Issues

- Reduce texture resolution
- Simplify shader logic (fewer texture samples)
- Check browser GPU acceleration is enabled

## Future Features (Documented for Later)

### Face Detection Integration

- Use **TensorFlow.js Face Landmarks API**
- Detect facial keypoints (eyes, nose, mouth)
- Auto-scale and position mask to match face proportions
- Allow manual adjustment (drag, scale, rotate)

Implementation: `npm install @tensorflow-models/face-landmarks-detection`

### Export Functionality

- Capture final composition as PNG/JPG
- Render Three.js scene to canvas: `renderer.render(scene, camera)`
- Convert to blob: `canvas.toBlob()`
- Trigger download or use Web Share API

### Touch Gesture Controls

- **Pinch-to-zoom**: Adjust mask scale
- **Drag**: Reposition mask
- **Two-finger rotate**: Adjust mask angle
- Use touch event listeners on canvas

### Mask Customization

- Color picker to tint mask
- Opacity slider
- Blend modes (multiply, screen, overlay)
- Real-time uniform updates

## Mask Assets Guide

### Sources

- **Flaticon** / **Freepik**: Search "japanese mask" (check licenses)
- **Wikimedia Commons**: Historical photos (public domain)
- **AI Generation**: "traditional japanese [name] mask, transparent background, high detail"

### Requirements

- **Format**: PNG with alpha channel
- **Resolution**: Min 1024x1024px (2048x2048px ideal)
- **Aspect**: Square, mask centered
- **Background**: Fully transparent

### Implementation

1. Place PNG in `/public/masks/[maskname].png`
2. Update `MASKS` array in `MaskSelector.tsx` with `imagePath`
3. Load in `ThreeScene.tsx` instead of procedural generation:

```typescript
loader.load("/masks/hannya.png", (texture) => {
  setMaskTexture(texture);
});
```

## Critical Notes

- **All processing is client-side**: Photos never leave user's device (privacy-first)
- **No backend required**: Pure frontend application
- **Responsive by design**: Mobile-first Tailwind approach
- **Extensible architecture**: Easy to add new effects/masks
- **TypeScript strict mode**: Catch errors at compile time

## Work Item Tracking & Nomenclature

This project follows a structured approach to tracking features, bugs, and hotfixes. All work items are documented and numbered for clear tracking.

### Work Item Types

**🌟 Features (FEAT-XXX)**

- New functionality or enhancements
- Branch naming: `feature/XXX-short-description`
- Document in: `docs/features/XXX-feature-name.md`
- Example: `FEAT-001: Image Preview After Upload`

**🐛 Bugs (BUG-XXX)**

- Fixing broken functionality
- Branch naming: `bugfix/XXX-short-description`
- Document in: `docs/bugs/XXX-bug-name.md`
- Example: `BUG-001: Camera permission error handling`

**🔥 Hotfixes (HOTFIX-XXX)**

- Critical production issues requiring immediate fix
- Branch naming: `hotfix/XXX-short-description`
- Document in: `docs/hotfixes/XXX-hotfix-name.md`
- Example: `HOTFIX-001: Image upload crash on iOS`

### Feature Development Process

1. **Document First**: Create feature document in `docs/features/XXX-feature-name.md`

   - Problem Statement
   - Proposed Solution
   - Implementation Plan (phases with specific file changes)
   - Testing Checklist
   - Success Metrics

2. **Create Branch**: `git checkout -b feature/XXX-short-description`

3. **Implement**: Follow the implementation plan from feature document

4. **Commit Pattern**:

   ```
   FEAT-XXX: Brief description

   - Detailed change 1
   - Detailed change 2
   ```

5. **Pull Request**: Title format `FEAT-XXX: Feature Name`

### AI Assistant Guidelines for Work Items

When implementing features/bugs/hotfixes:

1. **Always reference the work item number** in commits and PRs
2. **Follow the implementation plan** outlined in the feature document
3. **Update the feature document** with implementation notes and decisions
4. **Check off testing checklist items** as you verify them
5. **Mark Definition of Done items** when complete

### Current Work Items

Track active work in feature documents. Reference `docs/CONTRIBUTING.md` for complete workflow.

## Quick Reference

**Add mask**: Update `MaskType` union + `MASKS` array + add PNG to `/public/masks/`  
**Add effect**: Create shader file + add to types + update `ThreeScene` switch + add to `EffectSelector`  
**Debug shader**: Check browser console for WebGL errors  
**Test mobile**: Use Chrome DevTools device emulation  
**Optimize image**: Use `resizeImage()` utility before processing  
**Start new feature**: Create doc in `docs/features/`, follow FEAT-XXX pattern

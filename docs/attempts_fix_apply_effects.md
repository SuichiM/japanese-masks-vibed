# Attempts to Fix Apply Effects Bug

**Date**: November 5, 2025  
**Last Updated**: November 6, 2025  
**Issue**: Effects not rendering - user sees original photo but no mask overlay or effect application  
**Status**: BREAKTHROUGH - ROOT CAUSE IDENTIFIED

---

## Problem Description

User uploads photo → selects mask → chooses effect → **NO VISIBLE CHANGE**

Expected: Mask should overlay on photo with selected effect (fade, reveal, wipe, etc.)  
Actual: Original photo displays without any mask or effect applied

---

## Root Cause Investigation

### Initial Hypothesis (INCORRECT)

Believed the mask texture was too small (150x200 radius covering only 60% of 512x512 canvas), causing most UV coordinates to sample transparent areas (alpha=0).

**Attempt 1**: Scaled up procedural mask from 150x200 to 200x240 radius (lines 395-540 in ThreeScene.tsx)

- Result: No change in behavior
- Reason failed: This wasn't the root issue

### Second Hypothesis (INCORRECT)

Thought shaders weren't receiving texture data properly or alpha compositing was broken.

**Attempt 2**: Added extensive debug logging

- Added console logs for texture dimensions, center pixel RGBA values
- Added shader debug useEffect to log uniforms
- Console showed:
  - Photo texture loaded: 1060 x 1080 ✓
  - Mask texture created with alpha channel ✓
  - Center pixel RGBA: [213, 50, 50, 255] ✓
  - Animation loop running (progress values updating) ✓
- Result: All textures loading correctly, but still no visual effect
- Reason failed: Textures were fine, issue was elsewhere

### Third Hypothesis (INCORRECT)

Suspected the face guide overlay from ImageUploader was being baked into the image.

**Attempt 3**: Modified ImageUploader.tsx confirmImage() function (lines 74-109)

- Changed from exporting canvas.toDataURL() directly
- Created temporary canvas to draw ONLY the image without guide overlay
- Applied imageOffset transformations
- Result: Guide no longer in exported image, but effects still didn't work
- Reason failed: Guide wasn't the issue blocking effects

### Fourth Hypothesis (PARTIALLY CORRECT)

Analyzed working_example/ directory which had a functional fluid reveal effect.

**Key Findings from Working Example**:

1. Uses **two-pass rendering**: fluid simulation shader → display shader
2. Uses **two complete images**:
   - `bottomTexture` = original user photo (IMG_2.jpg)
   - `topTexture` = **same photo but with mask already composited** (IMG_1-top.jpg)
3. Shader doesn't composite mask - it **blends between two pre-composited images**
4. Fluid/effect acts as blend factor, not the mask itself

**Critical Insight**:

- Our approach: Try to composite mask over photo IN the shader using alpha blending
- Working approach: Pre-composite mask onto photo on CPU, then shader just reveals it

**Attempt 4**: Refactored ThreeScene to pre-composite textures (lines 380-475)

- Changed from `maskTexture` state to `compositedTexture` state
- Load photo first
- Load mask (tengu.png)
- Create canvas with photo.width × photo.height
- Draw photo as base layer
- Draw mask on top (scaled to fit, centered)
- Export canvas as `compositedTexture` (photo+mask combined)
- Updated shader to blend between `photoTexture` (original) and `compositedTexture` (with mask)

**Attempt 5**: Updated fadeTransition shader to new approach

- Old: `mix(photoColor.rgb, maskColor.rgb, maskColor.a * progress)`
- New: `mix(originalPhoto, maskedPhoto, progress)`
- Removed alpha compositing logic - now just simple blend between two images

**Result**: Still not working after all these changes

---

## BREAKTHROUGH DISCOVERY (November 6, 2025)

### Critical Finding: Viewport Resize Trigger

**Discovery**: Effects ARE working but require a viewport resize event to render properly.

**Reproduction Steps**:

1. Upload image
2. Adjust image to guides
3. Select Tengu mask
4. Choose an auto effect (fadeTransition, wipeReveal, etc.)
5. **Trigger**: Resize viewport (mobile ↔ desktop breakpoint)
6. **Result**: Effect renders correctly FOR THE FIRST TIME ONLY

**Key Observations**:

✅ **Works once per effect**: First viewport resize after selecting an effect triggers rendering  
❌ **Doesn't work on subsequent resizes**: Changing viewport size again has no effect  
❌ **Doesn't work when changing effects**: Switching to a different effect and resizing doesn't trigger  
✅ **Auto effects only**: fadeTransition, wipeReveal, diagonalWipe, pixelateDissolve, radialWipe, zoomReveal, glitchTransition  
❌ **Interactive effects still broken**: mouseReveal, circleReveal, rippleDistortion never work

**Specific Behavior Pattern**:

- Mobile → Desktop resize: Effect appears
- Desktop → Mobile resize: Effect appears
- No resize: Effect never appears
- Second resize: No change
- Change effect + resize: No change

### Root Cause Analysis

This behavior strongly suggests a **React Three Fiber canvas initialization issue**:

**Theory**: The composited texture is created and set in state, but Three.js doesn't receive/apply it until the canvas re-renders due to viewport size change.

**Possible causes**:

1. **Texture not marked for update**:

   ```javascript
   compositedTex.needsUpdate = true; // Missing?
   ```

2. **React Three Fiber cache issue**:

   - Canvas component caches render state
   - Viewport resize forces full re-render
   - Texture finally gets uploaded to GPU during re-render

3. **Uniform update timing**:

   - `useMemo` for shader setup might not trigger when texture changes
   - Uniforms created before texture is ready
   - Resize triggers useMemo re-execution

4. **Material update missing**:

   ```javascript
   material.needsUpdate = true; // After changing uniforms?
   ```

5. **WebGL context state**:
   - Texture uploaded but not bound to correct texture unit
   - Resize triggers texture rebinding
   - First render has stale texture state

### Why Interactive Effects Still Fail

Interactive effects (mouseReveal, circleReveal, rippleDistortion) never work even with resize because:

**Hypothesis**: They rely on event listeners that aren't properly attached or mouse position uniforms that aren't updating.

Evidence from code:

- `handleMouseMove` and `handleClick` defined in `useEffect`
- Event listeners added to `gl.domElement` (canvas)
- But if canvas isn't properly initialized, events might not fire
- Or mouse position → UV coordinate conversion might be broken

**Test needed**: Log mouse events to confirm they're firing and positions are correct.

### Implications

This discovery narrows the issue significantly:

**NOT the problem**:

- ❌ Shader logic (shaders work once triggered)
- ❌ Texture compositing (compositedTexture is correct)
- ❌ Texture loading (all textures load successfully)
- ❌ Animation loop (useFrame runs correctly)

**IS the problem**:

- ✅ React Three Fiber render/update cycle
- ✅ Texture → GPU upload timing
- ✅ Material/uniform update propagation
- ✅ Canvas initialization sequence

### Recommended Fix Approaches

**Priority 1: Force texture update**

```typescript
const compositedTex = new THREE.CanvasTexture(canvas);
compositedTex.minFilter = THREE.LinearFilter;
compositedTex.magFilter = THREE.LinearFilter;
compositedTex.needsUpdate = true; // ← ADD THIS
setCompositedTexture(compositedTex);
```

**Priority 2: Force material update in useEffect**

```typescript
useEffect(() => {
  if (meshRef.current?.material) {
    const material = meshRef.current.material as THREE.ShaderMaterial;
    material.needsUpdate = true;
    material.uniformsNeedUpdate = true;
  }
}, [compositedTexture]); // Trigger when texture changes
```

**Priority 3: Invalidate React Three Fiber**

```typescript
import { useThree } from "@react-three/fiber";

const { invalidate } = useThree();
useEffect(() => {
  if (compositedTexture) {
    invalidate(); // Force re-render
  }
}, [compositedTexture, invalidate]);
```

**Priority 4: Debug event listeners**

```typescript
useEffect(() => {
  const handleMouseMove = (e: MouseEvent) => {
    console.log("Mouse move:", e.clientX, e.clientY); // Verify events fire
    // ... rest of handler
  };
  // ... rest of event setup
}, [gl, effect]);
```

### Updated Status Summary

**What We Now Know Works**:

✅ Shader compilation and execution  
✅ Texture compositing (mask overlays correctly on photo)  
✅ Animation loop (uniforms update each frame)  
✅ Auto effects logic (fade, wipe, zoom, etc.)  
✅ Viewport-triggered rendering (proves everything works)

**What We Now Know Is Broken**:

❌ Initial canvas render (doesn't show effect until resize)  
❌ Texture/material update propagation (React Three Fiber issue)  
❌ Interactive effect event handling (mouse/click events)  
❌ Effect switching (only first effect works with resize trick)

**Next Debugging Steps**:

1. **Add `needsUpdate` flags** to texture and material
2. **Use `invalidate()`** to force React Three Fiber re-render
3. **Log event handlers** to verify mouse events fire
4. **Test effect switching** after applying fixes
5. **Verify interactive effects** after fixing render issue

**Critical insight**: The fact that resize works proves our shader logic, texture compositing, and animation are all correct. The bug is purely a rendering/update timing issue in React Three Fiber or Three.js state management.

---

## Code Changes Summary

### Files Modified

#### `/src/components/ThreeScene.tsx`

**Major refactor** (lines 380-500):

```typescript
// Old approach:
const [maskTexture, setMaskTexture] = useState<THREE.Texture | null>(null);
// Loaded mask as separate texture with alpha channel
// Passed both textures to shader
// Shader tried to composite them

// New approach:
const [compositedTexture, setCompositedTexture] =
  useState<THREE.Texture | null>(null);
// Load photo → load mask → composite on canvas → create texture
// Pass photo (original) and compositedTexture (photo+mask)
// Shader just blends between them
```

**Texture Loading Logic**:

- Photo loads first
- On success, trigger mask load
- On mask success, create canvas compositing:
  ```javascript
  ctx.drawImage(photoImg, 0, 0);
  // Scale mask to fit
  const scale = Math.min(
    canvas.width / maskImg.width,
    canvas.height / maskImg.height
  );
  ctx.drawImage(maskImg, x, y, scaledWidth, scaledHeight);
  ```

**Changed conditional**:

- Old: `if (!photoTexture || !maskTexture)`
- New: `if (!photoTexture || !compositedTexture)`

**SceneContent props**:

- Old: `maskTexture={maskTexture}` (separate mask)
- New: `maskTexture={compositedTexture}` (composited image)

#### `/src/components/ImageUploader.tsx`

**confirmImage() function** (lines 74-109):

- Old: `canvas.toDataURL()` (exported canvas with guide drawn on it)
- New: Create temp canvas, draw only image with offset, export that
- Purpose: Remove face guide overlay from exported image

#### `/src/shaders/fadeTransition.ts`

**Complete rewrite**:

```glsl
// Old approach:
float maskOpacity = maskColor.a * uFadeProgress;
vec3 blended = mix(photoColor.rgb, maskColor.rgb, maskOpacity);

// New approach:
vec4 originalPhoto = texture2D(uPhotoTexture, vUv);
vec4 maskedPhoto = texture2D(uMaskTexture, vUv);  // Now composited
vec4 blended = mix(originalPhoto, maskedPhoto, uFadeProgress);
```

#### Debug logging added throughout:

- Photo texture dimensions
- Mask texture dimensions
- Center pixel RGBA values
- Composited texture creation confirmation
- Shader uniforms inspection
- Animation loop progress values

---

## Current State

### What Works

✅ Image upload and preview  
✅ Drag positioning with face guide  
✅ Mask selection (6 masks available)  
✅ Effect selection (10 effects available)  
✅ Tengu mask PNG loads successfully (512x512, transparent background)  
✅ Photo texture loads (1060x1080 confirmed)  
✅ Canvas compositing executes (no errors)  
✅ Textures passed to shader (confirmed via debug logs)  
✅ Animation loop runs (useFrame updating uniforms)  
✅ WebGL context active (Three.js rendering)

### What Doesn't Work

❌ No mask overlay visible on photo  
❌ No effect applied when changing effects  
❌ Photo displays but looks completely unchanged  
❌ No visual difference between "original" and "composited" textures

---

## Theories Not Yet Tested

### Theory 1: Canvas Compositing Issue

The canvas compositing might not be creating a visible mask overlay because:

- Mask PNG might have incorrect alpha channel
- Scale calculation might be positioning mask off-screen
- Canvas might not be capturing the draw operations
- Z-order or blend mode might be wrong

**Test**: Export compositedTexture canvas as data URL and visually inspect it

### Theory 2: Texture Update Timing

React state updates might not be triggering Three.js texture updates:

- `setCompositedTexture()` called but texture not marked as needing update
- React Three Fiber might not be detecting texture change
- Uniforms might be cached from previous render

**Test**: Add `texture.needsUpdate = true` after every texture creation

### Theory 3: Shader Uniform Binding

The uniforms might not be correctly bound to shader:

- `uMaskTexture` might be receiving wrong texture
- Texture slots might be conflicting
- ShaderMaterial might not be updating uniforms properly

**Test**: Read back uniform values in useFrame and log them

### Theory 4: UV Coordinate Mismatch

Photo and mask might have different aspect ratios causing misalignment:

- Photo: 1060x1080 (aspect ~0.98)
- Mask: 512x512 (aspect 1.0)
- Plane geometry might be stretching one incorrectly

**Test**: Force both textures to same dimensions before compositing

### Theory 5: Render Target Issue

React Three Fiber Canvas might not be rendering the updated textures:

- Frame buffer not updating
- Double buffering issue
- Render order problem

**Test**: Use vanilla Three.js instead of React Three Fiber

### Theory 6: Working Example Uses Different Architecture

The working example uses a completely different rendering pipeline:

- **Two-pass rendering**: Fluid simulation pass → Display pass
- **Ping-pong buffers**: WebGLRenderTarget for fluid state
- **Separate scenes**: simScene and displayScene
- Our single-pass approach might be fundamentally incompatible

**Next Step**: Implement full two-pass rendering like working example

---

## Files to Reference

### Working Example Analysis

- `/working_example/src/main.js` - Full implementation of fluid reveal effect
- `/working_example/public/IMG_1-top.jpg` - Photo WITH mask composited
- `/working_example/public/IMG_2.jpg` - Original photo without mask

**Key Code Sections**:

- Lines 167-235: `loadImage()` function - loads and resizes images
- Lines 151-161: Uniforms setup with topTexture and bottomTexture
- Lines 27-66: `fluidFragmentShader` - creates trail/circle mask
- Lines 68-97: `displayFragmentShader` - blends between two images based on fluid

### Our Implementation

- `/src/components/ThreeScene.tsx` - Main WebGL scene component
- `/src/components/ImageUploader.tsx` - Image capture and positioning
- `/src/shaders/fadeTransition.ts` - Updated shader (test case)
- `/src/shaders/*.ts` - Other 9 effect shaders (not yet updated)
- `/public/masks/tengu.png` - Only real mask image available

---

## Next Steps (When Resuming)

### Option A: Debug Current Approach

1. **Visual inspection**: Export compositedTexture canvas to data URL, view in browser
2. **Texture verification**: Log texture.image in shader debug to confirm it's not null
3. **Manual shader test**: Create simple shader that just shows uMaskTexture (ignore uPhotoTexture)
4. **Simplify**: Remove all effects, just try to show composited texture on plane

### Option B: Adopt Working Example Architecture

1. **Create fluid simulation shader** (from working_example)
2. **Implement two-pass rendering**:
   - First pass: Render fluid trails/circles to RenderTarget
   - Second pass: Use fluid as blend mask between photo and composited
3. **Add ping-pong buffers** for fluid state persistence
4. **Separate display shader** that handles final blending

### Option C: Fallback to Simpler Approach

1. **Remove all effects** temporarily
2. **Single static composite**: Just show photo+mask without any animation
3. **Verify basic rendering works** before adding effects back
4. **Add effects one at a time** after static version works

---

## Questions to Answer

1. **Is the composited canvas actually showing the mask?**

   - Export canvas.toDataURL() and inspect visually
   - Check if mask is visible in composited version

2. **Are the shader uniforms receiving the correct textures?**

   - Log texture IDs in useFrame
   - Verify uPhotoTexture !== uMaskTexture (different texture objects)

3. **Is the shader even being executed?**

   - Replace fragment shader with simple red color
   - Confirm shader compilation isn't silently failing

4. **Does our single-pass approach work at all?**

   - Maybe the working example's two-pass approach is required
   - Our architecture might be fundamentally broken

5. **Is React Three Fiber the problem?**
   - Test with vanilla Three.js WebGLRenderer
   - Eliminate React state management as variable

---

## Console Output Reference

Last known console output when effects were tested:

```
ThreeScene render: {photoUrl: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD...", maskType: "tengu", effect: "fadeTransition"}
Photo texture loaded: 1060 x 1080
Mask loaded: 512 x 512
Composited texture created (photo + mask)
=== SHADER DEBUG ===
Effect: fadeTransition
Photo texture: [Object]
Mask texture: [Object]
Uniforms: ["uPhotoTexture", "uMaskTexture", "uFadeProgress"]
Photo texture size: 1060 x 1080
Mask texture size: 1060 x 1080  // Note: Same as photo (composited)
Fade progress: 0.5 (animating between 0-1)
```

Everything reports success, but no visual change occurs.

---

## Relevant Documentation

- Three.js Texture docs: https://threejs.org/docs/#api/en/textures/Texture
- React Three Fiber hooks: https://docs.pmnd.rs/react-three-fiber/api/hooks
- WebGL shader uniforms: https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/uniform
- Canvas compositing: https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage

---

## Final Notes

After 6 major attempts and multiple hours of debugging:

- All technical components appear to be working correctly
- Textures load, shaders compile, animation runs
- But the final visual output shows no effect

This suggests a **fundamental architectural mismatch** between our approach and what's required for WebGL texture blending. The working example uses a significantly more complex two-pass rendering system that might be essential for this type of effect.

**Recommendation**: When resuming, start by implementing the full two-pass architecture from the working example rather than trying to debug the current single-pass approach further.

# Japanese Masks Vibe

🎭 **Transform your photos with traditional Japanese masks and WebGL effects**

An interactive Three.js application that overlays traditional Japanese masks on portrait photos with stunning WebGL-powered reveal effects. Built with React, TypeScript, Vite, and Tailwind CSS.

## ✨ Features

- **📸 Browser-Based Image Capture**: Upload photos or use your webcam - all processing happens client-side
- **🎭 Traditional Japanese Masks**: Choose from 6 authentic masks (Hannya, Kitsune, Oni, Tengu, Okame, Hyottoko)
- **✨ 10 Interactive Effects**:
  - Mouse Reveal - Follow cursor to reveal
  - Click Reveal - Expanding circle from click
  - Fade Transition - Smooth cross-fade
  - Wipe Reveal - Left-to-right curtain
  - Diagonal Wipe - Corner-to-corner
  - Pixelate Dissolve - Blocky pixel effect
  - Radial Wipe - Clock-hand sweep
  - Zoom Reveal - Scale from center
  - Ripple Distortion - Water ripple effect
  - Glitch Transition - Digital glitch aesthetic

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will open at `http://localhost:3000`

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── ImageUploader.tsx   # Photo capture/upload
│   ├── MaskSelector.tsx    # Mask selection UI
│   ├── EffectSelector.tsx  # Effect selection UI
│   └── ThreeScene.tsx      # Three.js rendering
├── hooks/
│   └── useImageCapture.ts  # Webcam access hook
├── shaders/            # GLSL shaders (10 effects)
│   ├── mouseReveal.ts
│   ├── circleReveal.ts
│   ├── fadeTransition.ts
│   └── ... (7 more)
├── utils/
│   ├── imageProcessing.ts  # Canvas utilities
│   └── cn.ts              # Tailwind class merger
├── types/
│   └── index.ts           # TypeScript definitions
├── App.tsx                # Main app component
└── main.tsx              # Entry point
```

## 🎨 Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **Three.js** - 3D rendering
- **React Three Fiber** - Declarative Three.js
- **Tailwind CSS** - Utility-first styling
- **GLSL Shaders** - Custom WebGL effects

## 📱 Mobile First

The app is fully responsive with mobile-first design:

- Touch-friendly UI elements
- Responsive grid layouts
- Optimized for all screen sizes
- Camera access on mobile devices

## 🎭 Adding Custom Masks

1. Create PNG with transparent background (1024x1024px recommended)
2. Add to `/public/masks/[maskname].png`
3. Update `MASKS` array in `src/components/MaskSelector.tsx`
4. Add mask type to `src/types/index.ts`

See [Mask Sourcing Guide](#mask-sourcing-guide) below for resources.

## 🔮 Future Features

Planned enhancements documented in `/docs/` folder with complete implementation guides:

📁 **[See Full Feature Roadmap](docs/README.md)**

### High Priority

- 🎯 **[Face Detection](docs/face-detection.md)** - TensorFlow.js auto-alignment (~6-8 hours)
- 💾 **[Export Functionality](docs/export-functionality.md)** - Download & share images (~2-3 hours)
- 🎨 **[Mask Customization](docs/mask-customization.md)** - Color, opacity, blend modes (~3-4 hours)
- ⚡ **[Quick Wins & Polish](docs/quick-wins.md)** - Keyboard shortcuts, toasts, animations (~2-3 hours)

### Medium Priority

- 👆 **[Touch Gestures](docs/touch-gestures.md)** - Mobile pinch/drag/rotate (~4-5 hours)
- 🎬 **[Animation Recording](docs/animation-recording.md)** - Export to GIF/MP4 (~4-6 hours)

Each feature document includes:

- Step-by-step implementation guide
- Complete code examples
- Benefits & challenges
- Testing checklists

## 🎯 Effect Development

Each effect consists of:

1. Vertex shader (UV coordinate pass-through)
2. Fragment shader (pixel color calculation)
3. Uniforms (parameters from CPU to GPU)
4. Animation logic in `useFrame` hook

Example structure:

```typescript
// src/shaders/myEffect.ts
export const myEffectVertexShader = `...`;
export const myEffectFragmentShader = `...`;

// In ThreeScene.tsx
case 'myEffect':
  return {
    vertexShader: myEffectVertexShader,
    fragmentShader: myEffectFragmentShader,
    uniforms: {
      uPhotoTexture: { value: photoTexture },
      uMaskTexture: { value: maskTexture },
      uCustomParam: { value: 0 },
    },
  };
```

## 📚 Mask Sourcing Guide

### Free Resources

- **Flaticon**: Search "japanese mask" (requires attribution)
- **Freepik**: Traditional mask vectors
- **Wikimedia Commons**: Historical mask photos
- **OpenGameArt**: Public domain Asian art

### AI Generation

- **Midjourney/DALL-E**: "traditional japanese [mask name] on white background, PNG, high contrast"
- **Stable Diffusion**: Use inpainting to remove backgrounds

### Requirements

- Format: PNG with transparency
- Resolution: Minimum 1024x1024px
- Aspect: Roughly square, centered
- Background: Fully transparent

## 🛠️ Development Commands

```bash
npm run dev       # Start dev server with hot reload
npm run build     # Type-check + production build
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

## 📄 License

MIT License - feel free to use for personal or commercial projects

## 🙏 Acknowledgments

- Traditional Japanese mask designs
- Three.js community
- React Three Fiber team
- Tailwind CSS

---

Built with ❤️ using modern web technologies

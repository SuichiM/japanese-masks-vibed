import { useState } from "react";
import { ImageUploader } from "./components/ImageUploader";
import { MaskSelector } from "./components/MaskSelector";
import { EffectSelector } from "./components/EffectSelector";
import { ThreeScene } from "./components/ThreeScene";
import { MaskType, EffectType } from "./types";
import { INTERACTIVE_EFFECTS, AUTO_EFFECTS } from "./constants/effects";

function App() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedMask, setSelectedMask] = useState<MaskType | null>(null);
  const [selectedEffect, setSelectedEffect] =
    useState<EffectType>("mouseReveal");

  const handleReset = () => {
    setUploadedImage(null);
    setSelectedMask(null);
    setSelectedEffect("mouseReveal");
  };

  return (
    <div className="min-h-screen bg-japanese-gray flex flex-col overflow-y-scroll">
      {/* Header */}
      <header className="bg-japanese-black border-b-4 border-japanese-red py-4 md:py-6 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 md:mb-4">
            🎭 Japanese Masks - Vibe coded project
          </h1>
          <p className="text-base md:text-xl text-gray-300">
            Transform your photos with traditional Japanese masks and WebGL
            effects
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto py-4 md:py-6 px-4 w-full">
        {!uploadedImage ? (
          // Step 1: Upload or Capture Image
          <div className="flex flex-col items-center">
            <div className="mb-4 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Step 1: Choose Your Photo
              </h2>
              <p className="text-gray-400">
                Upload a portrait or take a photo with your camera
              </p>
            </div>
            <ImageUploader onImageSelect={setUploadedImage} />
          </div>
        ) : !selectedMask ? (
          // Step 2: Select Mask
          <div className="flex flex-col items-center">
            <div className="mb-4 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Step 2: Select Your Mask
              </h2>
              <p className="text-gray-400">
                Choose from traditional Japanese masks
              </p>
            </div>
            <MaskSelector
              selectedMask={selectedMask}
              onSelectMask={setSelectedMask}
            />
            <button
              className="mt-8 px-6 py-3 bg-japanese-lightGray hover:bg-gray-600 text-white rounded-xl transition-all duration-300"
              onClick={handleReset}
            >
              ← Change Photo
            </button>
          </div>
        ) : (
          // Step 3: Apply Effects
          <div className="flex flex-col gap-8">
            <div className="text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Step 3: Experience the Effect
              </h2>
              <p className="text-gray-400">
                {selectedEffect === "mouseReveal"
                  ? "Move your mouse over the image to reveal the mask"
                  : selectedEffect === "circleReveal"
                  ? "Click anywhere to apply the mask in expanding circles"
                  : selectedEffect === "rippleDistortion"
                  ? "Move your mouse to create ripple effects with the mask"
                  : "Watch as the mask automatically blends with your photo"}
              </p>
            </div>

            {/* Desktop Layout: Effects on sides, Image in center */}
            <div className="hidden md:flex gap-6 items-start justify-center">
              {/* Left: Interactive Effects */}
              <div className="w-64 lg:w-72 flex-shrink-0">
                <EffectSelector
                  title="Interactive"
                  icon="🖱️"
                  effects={INTERACTIVE_EFFECTS}
                  selectedEffect={selectedEffect}
                  onSelectEffect={setSelectedEffect}
                />
              </div>

              {/* Center: Three.js Scene */}
              <div className="flex-1 max-w-2xl">
                <ThreeScene
                  photoUrl={uploadedImage}
                  maskType={selectedMask}
                  effect={selectedEffect}
                />
              </div>

              {/* Right: Auto Effects */}
              <div className="w-64 lg:w-72 flex-shrink-0">
                <EffectSelector
                  title="Auto"
                  icon="✨"
                  effects={AUTO_EFFECTS}
                  selectedEffect={selectedEffect}
                  onSelectEffect={setSelectedEffect}
                />
              </div>
            </div>

            {/* Mobile Layout: Effect Selector below image */}
            <div className="md:hidden flex flex-col gap-8">
              <div className="space-b-4">
                <EffectSelector
                  title="Interactive Effects"
                  icon="🖱️"
                  effects={INTERACTIVE_EFFECTS}
                  selectedEffect={selectedEffect}
                  onSelectEffect={setSelectedEffect}
                />
              </div>
              <div className="w-full">
                <ThreeScene
                  photoUrl={uploadedImage}
                  maskType={selectedMask}
                  effect={selectedEffect}
                />
              </div>
              <div className="space-t-4">
                <EffectSelector
                  title="Auto Effects"
                  icon="✨"
                  effects={AUTO_EFFECTS}
                  selectedEffect={selectedEffect}
                  onSelectEffect={setSelectedEffect}
                />
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-4">
              <button
                className="px-8 py-3 bg-japanese-lightGray hover:bg-gray-600 text-white rounded-xl transition-all duration-300 font-semibold"
                onClick={() => setSelectedMask(null)}
              >
                ← Change Mask
              </button>
              <button
                className="px-8 py-3 bg-japanese-red hover:bg-japanese-darkRed text-white rounded-xl transition-all duration-300 font-semibold"
                onClick={handleReset}
              >
                🔄 Start Over
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-japanese-black border-t border-gray-800 py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm md:text-base">
            Built with React, TypeScript, Three.js, and Tailwind CSS
          </p>
          <p className="text-gray-500 text-xs md:text-sm mt-2">
            All processing happens in your browser - your photos never leave
            your device
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

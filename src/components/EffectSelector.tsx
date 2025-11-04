import { Effect, EffectType } from "../types";
import { cn } from "../utils/cn";

const EFFECTS: Effect[] = [
  {
    id: "mouseReveal",
    name: "Mouse Reveal",
    description: "Follow cursor to reveal",
    category: "interactive",
  },
  {
    id: "circleReveal",
    name: "Click Reveal",
    description: "Expanding circle",
    category: "interactive",
  },
  {
    id: "fadeTransition",
    name: "Fade",
    description: "Smooth cross-fade",
    category: "auto",
  },
  {
    id: "wipeReveal",
    name: "Wipe",
    description: "Left-to-right curtain",
    category: "auto",
  },
  {
    id: "diagonalWipe",
    name: "Diagonal Wipe",
    description: "Corner-to-corner",
    category: "auto",
  },
  {
    id: "pixelateDissolve",
    name: "Pixelate",
    description: "Blocky pixel dissolve",
    category: "auto",
  },
  {
    id: "radialWipe",
    name: "Radial Wipe",
    description: "Clock-hand sweep",
    category: "auto",
  },
  {
    id: "zoomReveal",
    name: "Zoom",
    description: "Scale from center",
    category: "auto",
  },
  {
    id: "rippleDistortion",
    name: "Ripple",
    description: "Water ripple effect",
    category: "interactive",
  },
  {
    id: "glitchTransition",
    name: "Glitch",
    description: "Digital glitch",
    category: "auto",
  },
];

interface EffectSelectorProps {
  selectedEffect: EffectType;
  onSelectEffect: (effect: EffectType) => void;
}

export const EffectSelector = ({
  selectedEffect,
  onSelectEffect,
}: EffectSelectorProps) => {
  const interactiveEffects = EFFECTS.filter(
    (e) => e.category === "interactive"
  );
  const autoEffects = EFFECTS.filter((e) => e.category === "auto");

  const renderEffectButton = (effect: Effect) => (
    <button
      key={effect.id}
      className={cn(
        "p-4 md:p-5 rounded-xl transition-all duration-300",
        "border-2 hover:scale-105 active:scale-95",
        "bg-white shadow-md hover:shadow-xl text-left",
        selectedEffect === effect.id
          ? "border-japanese-red border-3 ring-4 ring-japanese-red/30 scale-105"
          : "border-gray-300 hover:border-japanese-red"
      )}
      onClick={() => onSelectEffect(effect.id)}
    >
      <h4 className="text-base md:text-lg font-bold text-gray-800 mb-1">
        {effect.name}
      </h4>
      <p className="text-xs md:text-sm text-gray-600">{effect.description}</p>
    </button>
  );

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-8">
      <h3 className="text-2xl md:text-3xl font-bold text-japanese-red text-center mb-8">
        Choose an Effect
      </h3>

      <div className="mb-8">
        <h4 className="text-lg md:text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🖱️</span> Interactive Effects
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {interactiveEffects.map(renderEffectButton)}
        </div>
      </div>

      <div>
        <h4 className="text-lg md:text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">✨</span> Auto Effects
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
          {autoEffects.map(renderEffectButton)}
        </div>
      </div>
    </div>
  );
};

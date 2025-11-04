import { useState } from "react";
import { Mask, MaskType } from "../types";
import { cn } from "../utils/cn";

const MASKS: Mask[] = [
  {
    id: "hannya",
    name: "Hannya",
    description: "Jealous female demon",
    imagePath: "/masks/hannya.png",
  },
  {
    id: "kitsune",
    name: "Kitsune",
    description: "Fox spirit",
    imagePath: "/masks/kitsune.png",
  },
  {
    id: "oni",
    name: "Oni",
    description: "Ogre demon",
    imagePath: "/masks/oni.png",
  },
  {
    id: "tengu",
    name: "Tengu",
    description: "Long-nosed goblin",
    imagePath: "/masks/tengu.png",
  },
  {
    id: "okame",
    name: "Okame",
    description: "Cheerful woman",
    imagePath: "/masks/okame.png",
  },
  {
    id: "hyottoko",
    name: "Hyottoko",
    description: "Comical male",
    imagePath: "/masks/hyottoko.png",
  },
];

interface MaskSelectorProps {
  selectedMask: MaskType | null;
  onSelectMask: (mask: MaskType) => void;
}

export const MaskSelector = ({
  selectedMask,
  onSelectMask,
}: MaskSelectorProps) => {
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const handleImageError = (maskId: string) => {
    setImageErrors((prev) => ({ ...prev, [maskId]: true }));
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
      <h3 className="text-2xl md:text-3xl font-bold text-japanese-red text-center mb-8">
        Select a Traditional Mask
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {MASKS.map((mask) => (
          <button
            key={mask.id}
            className={cn(
              "p-4 md:p-6 rounded-xl transition-all duration-300",
              "border-2 hover:scale-105 active:scale-95",
              "bg-white shadow-lg hover:shadow-2xl",
              selectedMask === mask.id
                ? "border-japanese-red border-4 ring-4 ring-japanese-red/30 scale-105"
                : "border-gray-300 hover:border-japanese-red"
            )}
            onClick={() => onSelectMask(mask.id)}
          >
            <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
              {!imageErrors[mask.id] ? (
                <img
                  src={mask.imagePath}
                  alt={mask.name}
                  className="w-full h-full object-contain p-2"
                  onError={() => handleImageError(mask.id)}
                />
              ) : (
                <span className="text-5xl md:text-6xl font-bold text-japanese-red">
                  {mask.name[0]}
                </span>
              )}
            </div>
            <h4 className="text-lg md:text-xl font-bold text-gray-800 mb-1">
              {mask.name}
            </h4>
            <p className="text-xs md:text-sm text-gray-600">
              {mask.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

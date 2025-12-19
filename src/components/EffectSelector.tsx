import { Effect, EffectType } from "../types";
import { cn } from "../utils/cn";

interface EffectSelectorProps {
  title?: string;
  effects: Effect[];
  selectedEffect: EffectType;
  onSelectEffect: (effect: EffectType) => void;
  icon?: string;
}

export const EffectSelector = ({
  title,
  effects,
  selectedEffect,
  onSelectEffect,
  icon,
}: EffectSelectorProps) => {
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
    <div className="w-full">
      {title && (
        <h4 className="text-lg md:text-xl font-semibold text-white mb-4 flex items-center gap-2">
          {icon && <span className="text-2xl">{icon}</span>}
          {title}
        </h4>
      )}
      <div className="flex flex-col gap-3">
        {effects.map(renderEffectButton)}
      </div>
    </div>
  );
};

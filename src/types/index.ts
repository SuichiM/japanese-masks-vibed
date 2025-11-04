export type MaskType =
  | "hannya"
  | "kitsune"
  | "oni"
  | "tengu"
  | "okame"
  | "hyottoko";

export type EffectType =
  | "mouseReveal"
  | "circleReveal"
  | "fadeTransition"
  | "wipeReveal"
  | "diagonalWipe"
  | "pixelateDissolve"
  | "radialWipe"
  | "zoomReveal"
  | "rippleDistortion"
  | "glitchTransition";

export interface Mask {
  id: MaskType;
  name: string;
  description: string;
  imagePath: string;
}

export interface Effect {
  id: EffectType;
  name: string;
  description: string;
  category: "interactive" | "auto";
}

export interface AppState {
  uploadedImage: string | null;
  selectedMask: MaskType | null;
  selectedEffect: EffectType;
  isCapturing: boolean;
}

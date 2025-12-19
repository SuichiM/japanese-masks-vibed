import { Effect } from "../types";

export const EFFECTS: Effect[] = [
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
    id: "rippleDistortion",
    name: "Ripple",
    description: "Water ripple effect",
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
    id: "glitchTransition",
    name: "Glitch",
    description: "Digital glitch",
    category: "auto",
  },
];

export const INTERACTIVE_EFFECTS = EFFECTS.filter(
  (e) => e.category === "interactive"
);

export const AUTO_EFFECTS = EFFECTS.filter((e) => e.category === "auto");

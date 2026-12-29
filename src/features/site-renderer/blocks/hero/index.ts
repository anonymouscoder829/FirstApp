import type { ComponentType } from "react";
import type { HeroVariant } from "@/types/template";
import type { BlockProps } from "../props";
import HeroSplit from "./hero-split";
import HeroSlider from "./hero-slider";
import HeroFull from "./hero-full";

export const heroes: Record<HeroVariant, ComponentType<BlockProps>> = {
  split: HeroSplit,
  slider: HeroSlider,
  full: HeroFull,
};

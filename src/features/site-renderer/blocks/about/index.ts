import type { ComponentType } from "react";
import type { AboutVariant } from "@/types/template";
import type { BlockProps } from "../props";
import About1 from "./about-1";

export const abouts: Record<AboutVariant, ComponentType<BlockProps>> = {
  about_1: About1,
};

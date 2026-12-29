import type { ComponentType } from "react";
import type { NavbarVariant } from "@/types/template";
import type { BlockProps } from "../props";
import Nav1 from "./nav-1";
import Nav2 from "./nav-2";
import Nav3 from "./nav-3";

export const navbars: Record<NavbarVariant, ComponentType<BlockProps>> = {
  nav_1: Nav1,
  nav_2: Nav2,
  nav_3: Nav3,
};

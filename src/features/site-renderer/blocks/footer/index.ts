import type { ComponentType } from "react";
import type { FooterVariant } from "@/types/template";
import type { BlockProps } from "../props";
import Footer1 from "./footer-1";

export const footers: Record<FooterVariant, ComponentType<BlockProps>> = {
  footer_1: Footer1,
};

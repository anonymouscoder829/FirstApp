import type { ComponentType } from "react";
import type { ContactVariant } from "@/types/template";
import type { BlockProps } from "../props";
import Contact1 from "./contact-1";

export const contacts: Record<ContactVariant, ComponentType<BlockProps>> = {
  contact_1: Contact1,
};

import type { ComponentType } from "react";
import type { CatalogVariant } from "@/types/template";
import type { BlockProps } from "../props";
import CatalogGrid from "./catalog-grid";
import CatalogTabs from "./catalog-tabs";
import CatalogList from "./catalog-list";

export const catalogs: Record<CatalogVariant, ComponentType<BlockProps>> = {
  grid: CatalogGrid,
  tabs: CatalogTabs,
  list: CatalogList,
};

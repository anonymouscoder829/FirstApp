"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PricingPlan, ThemeShowcaseItem } from "@/types/marketing";
import type { BusinessCategory } from "@/types/template";
import {
  findThemeShowcaseItem,
  getShowcaseItemsByBusinessType,
  themeShowcaseItems,
} from "../data/theme-showcase";

const BUSINESS_TYPES: BusinessCategory[] = ["bakery", "gym", "salon"];

function isBusinessCategory(value: string | null): value is BusinessCategory {
  return value !== null && BUSINESS_TYPES.includes(value as BusinessCategory);
}

interface DemoSelectionContextValue {
  /** Currently open theme in the Canva-style preview modal. */
  modalTheme: ThemeShowcaseItem | null;
  /** Ordered list of themes used by modal prev/next navigation. */
  modalList: ThemeShowcaseItem[];
  /** Theme currently attached to the Book a Demo form. */
  bookedTheme: ThemeShowcaseItem | null;
  /** Pricing plan currently attached to the Book a Demo form. */
  bookedPlan: PricingPlan | null;
  /** Business type pre-selected from a link or theme CTA (used when no theme is set). */
  preferredBusinessType: BusinessCategory | null;
  openPreviewModal: (
    theme: ThemeShowcaseItem,
    list?: ThemeShowcaseItem[]
  ) => void;
  navigateModalTheme: (theme: ThemeShowcaseItem) => void;
  closePreviewModal: () => void;
  selectThemeForBooking: (theme: ThemeShowcaseItem) => void;
  clearBookedTheme: () => void;
  selectPlanForBooking: (plan: PricingPlan) => void;
  clearBookedPlan: () => void;
}

const DemoSelectionContext = createContext<DemoSelectionContextValue | null>(
  null
);

export function DemoSelectionProvider({ children }: { children: ReactNode }) {
  const [modalTheme, setModalTheme] = useState<ThemeShowcaseItem | null>(null);
  const [modalList, setModalList] =
    useState<ThemeShowcaseItem[]>(themeShowcaseItems);
  const [bookedTheme, setBookedTheme] = useState<ThemeShowcaseItem | null>(
    null
  );
  const [bookedPlan, setBookedPlan] = useState<PricingPlan | null>(null);
  const [preferredBusinessType, setPreferredBusinessType] =
    useState<BusinessCategory | null>(null);

  const pushedHistoryRef = useRef(false);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const restoreFocus = useCallback(() => {
    const el = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (el && typeof el.focus === "function") {
      requestAnimationFrame(() => el.focus());
    }
  }, []);

  const syncUrlTheme = useCallback(
    (themeKey: string | null, mode: "push" | "replace") => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (themeKey) {
        url.searchParams.set("theme", themeKey);
      } else {
        url.searchParams.delete("theme");
      }
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      if (mode === "push") {
        window.history.pushState({ themePreviewOpen: true }, "", nextUrl);
        pushedHistoryRef.current = true;
      } else {
        window.history.replaceState(window.history.state, "", nextUrl);
      }
    },
    []
  );

  // Sync initial URL query params on mount (supports deep links & handoff from /preview).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get("theme");
    const businessTypeParam = params.get("businessType");
    const hash = window.location.hash;

    const matchedTheme = findThemeShowcaseItem(themeParam);

    if (hash === "#book-a-demo") {
      if (matchedTheme) {
        setBookedTheme(matchedTheme);
        setPreferredBusinessType(matchedTheme.template.category);
      } else if (isBusinessCategory(businessTypeParam)) {
        setPreferredBusinessType(businessTypeParam);
      }
      return;
    }

    if (matchedTheme) {
      setModalTheme(matchedTheme);
      setModalList(getShowcaseItemsByBusinessType("all"));
    } else if (isBusinessCategory(businessTypeParam)) {
      setPreferredBusinessType(businessTypeParam);
    }
  }, []);

  // Support browser Back/Forward closing or restoring the preview modal.
  useEffect(() => {
    function handlePopState() {
      const params = new URLSearchParams(window.location.search);
      const matched = findThemeShowcaseItem(params.get("theme"));
      const hash = window.location.hash;

      if (matched && hash !== "#book-a-demo") {
        setModalTheme(matched);
      } else {
        pushedHistoryRef.current = false;
        setModalTheme(null);
        restoreFocus();
      }
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [restoreFocus]);

  const openPreviewModal = useCallback(
    (theme: ThemeShowcaseItem, list?: ThemeShowcaseItem[]) => {
      if (typeof document !== "undefined") {
        lastFocusedRef.current = document.activeElement as HTMLElement | null;
      }
      setModalList(list && list.length > 0 ? list : themeShowcaseItems);
      setModalTheme(theme);
      syncUrlTheme(theme.key, "push");
    },
    [syncUrlTheme]
  );

  const navigateModalTheme = useCallback(
    (theme: ThemeShowcaseItem) => {
      setModalTheme(theme);
      syncUrlTheme(theme.key, "replace");
    },
    [syncUrlTheme]
  );

  const closePreviewModal = useCallback(() => {
    setModalTheme(null);
    if (pushedHistoryRef.current && typeof window !== "undefined") {
      pushedHistoryRef.current = false;
      window.history.back();
    } else {
      syncUrlTheme(null, "replace");
    }
    restoreFocus();
  }, [restoreFocus, syncUrlTheme]);

  const selectThemeForBooking = useCallback(
    (theme: ThemeShowcaseItem) => {
      setBookedTheme(theme);
      setPreferredBusinessType(theme.template.category);
      setModalTheme(null);
      pushedHistoryRef.current = false;
      lastFocusedRef.current = null;

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("businessType", theme.template.category);
        url.searchParams.set("theme", theme.key);
        url.hash = "book-a-demo";
        window.history.replaceState(
          null,
          "",
          `${url.pathname}${url.search}${url.hash}`
        );

        // Scroll after dialog scroll-lock releases on the next frame.
        requestAnimationFrame(() => {
          const section = document.getElementById("book-a-demo");
          if (section) {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          const nameInput = document.getElementById("demo-name");
          if (nameInput instanceof HTMLInputElement) {
            window.setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
          }
        });
      }
    },
    []
  );

  const clearBookedTheme = useCallback(() => {
    setBookedTheme(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("theme");
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}${url.search}${url.hash}`
      );
    }
  }, []);

  const selectPlanForBooking = useCallback((plan: PricingPlan) => {
    setBookedPlan(plan);
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        const section = document.getElementById("book-a-demo");
        if (section) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        const nameInput = document.getElementById("demo-name");
        if (nameInput instanceof HTMLInputElement) {
          window.setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
        }
      });
    }
  }, []);

  const clearBookedPlan = useCallback(() => {
    setBookedPlan(null);
  }, []);

  const value = useMemo<DemoSelectionContextValue>(
    () => ({
      modalTheme,
      modalList,
      bookedTheme,
      bookedPlan,
      preferredBusinessType,
      openPreviewModal,
      navigateModalTheme,
      closePreviewModal,
      selectThemeForBooking,
      clearBookedTheme,
      selectPlanForBooking,
      clearBookedPlan,
    }),
    [
      modalTheme,
      modalList,
      bookedTheme,
      bookedPlan,
      preferredBusinessType,
      openPreviewModal,
      navigateModalTheme,
      closePreviewModal,
      selectThemeForBooking,
      clearBookedTheme,
      selectPlanForBooking,
      clearBookedPlan,
    ]
  );

  return (
    <DemoSelectionContext.Provider value={value}>
      {children}
    </DemoSelectionContext.Provider>
  );
}

export function useDemoSelection(): DemoSelectionContextValue | null {
  return useContext(DemoSelectionContext);
}

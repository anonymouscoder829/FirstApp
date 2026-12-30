"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  sectionKey: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Isolates rendering faults inside individual section plugins so a single
 * malformed record never produces a white page on a customer's live site.
 */
export class SectionErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (process.env.NODE_ENV !== "production") {
      console.error(`[SectionErrorBoundary:${this.props.sectionKey}]`, error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

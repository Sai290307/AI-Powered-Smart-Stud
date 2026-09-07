"use client";

import { Component, type ReactNode } from "react";

interface Props {
  onError: () => void;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Catches render-time errors from the 3D scene (e.g. a failed GLB fetch that
 * suspends/throws) so the app never crashes and can show a friendly state.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown): void {
    console.error("[3D Learning] scene error:", error);
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

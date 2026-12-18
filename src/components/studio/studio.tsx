"use client";

import type { ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FoundationStudio } from "@/components/foundations/studio";
import { ThemeProvider } from "./theme-provider";

/** Keep the editor and all its portals on the same theme, including across route changes. */
export function StudioShell({ children }: { children: ReactNode; stars: number }) {
  return (
    <ThemeProvider>
      <TooltipProvider>{children}</TooltipProvider>
    </ThemeProvider>
  );
}

export function HomeSections() {
  return <FoundationStudio initialTab="Brand" />;
}

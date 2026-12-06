"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

/** Dark is the hero design; light is opt-in, so the OS preference is ignored. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="data-theme" defaultTheme="dark" enableSystem={false} themes={["dark", "light"]}>
      {children}
    </NextThemesProvider>
  );
}

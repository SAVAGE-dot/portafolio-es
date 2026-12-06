"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useSyncExternalStore, type ReactNode } from "react";

type ThemeProviderProps = {
  children: ReactNode;
};

// The theme script only runs from the server HTML. A locale change remounts
// this provider on the client, where React never executes inline scripts, so
// client-created copies are declared as inert data blocks.
const clientScriptProps = { type: "application/json" } as const;

function subscribe() {
  return () => {};
}

function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const hydrated = useHydrated();

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
      themes={["light", "dark"]}
      scriptProps={hydrated ? clientScriptProps : undefined}
    >
      {children}
    </NextThemesProvider>
  );
}

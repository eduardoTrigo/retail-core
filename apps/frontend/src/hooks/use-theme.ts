import { useEffect, useLayoutEffect, useState } from "react";

const storageKey = "retailcore-theme";
const mediaQuery = "(prefers-color-scheme: dark)";
type ThemePreference = "light" | "dark" | "system";

function readPreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // The system theme remains available when local storage is blocked.
  }
  return "system";
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(readPreference);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia(mediaQuery).matches,
  );
  const dark = preference === "dark" || (preference === "system" && systemDark);

  useEffect(() => {
    const media = window.matchMedia(mediaQuery);
    const onChange = (event: MediaQueryListEvent) =>
      setSystemDark(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, [dark]);

  function changePreference(value: string) {
    if (value !== "light" && value !== "dark" && value !== "system") return;
    setPreference(value);
    try {
      if (value === "system") localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, value);
    } catch {
      // Keep the current in-memory preference if storage is unavailable.
    }
  }

  return { preference, changePreference };
}

export type AppTheme = "light" | "dark" | "eye-care";

export const THEME_STORAGE_KEY = "vocab-forge-theme";

export const THEMES: { id: AppTheme; label: string; short: string }[] = [
  { id: "light", label: "Light", short: "Light" },
  { id: "dark", label: "Night", short: "Night" },
  { id: "eye-care", label: "Eye care", short: "Eye" },
];

export function isAppTheme(value: string | null | undefined): value is AppTheme {
  return value === "light" || value === "dark" || value === "eye-care";
}

export function getStoredTheme(): AppTheme {
  if (typeof window === "undefined") return "light";
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    return isAppTheme(raw) ? raw : "light";
  } catch {
    return "light";
  }
}

export function applyTheme(theme: AppTheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove("dark", "eye-care");
  if (theme === "dark") root.classList.add("dark");
  if (theme === "eye-care") root.classList.add("eye-care");
  root.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore quota / private mode
  }
}

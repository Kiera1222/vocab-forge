"use client";

import { THEMES, type AppTheme } from "@/lib/theme";
import { useTheme } from "@/components/theme-provider";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Display mode"
      className="inline-flex items-center gap-0.5 rounded-full border border-border bg-card/90 p-0.5 shadow-sm backdrop-blur-sm"
    >
      {THEMES.map((option) => {
        const active = theme === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            title={option.label}
            onClick={() => setTheme(option.id as AppTheme)}
            className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
              active
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {option.short}
          </button>
        );
      })}
    </div>
  );
}

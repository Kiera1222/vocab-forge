"use client";

import { Badge } from "@/components/ui/badge";
import { formatLevelLabel } from "@/lib/levels";
import type { LanguageCode, LevelCompletion } from "@/types/vocabulary";

export function LevelCompletionList({
  rows,
  compact = false,
  lang,
}: {
  rows: LevelCompletion[];
  compact?: boolean;
  lang?: LanguageCode;
}) {
  if (rows.length === 0) return null;

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      {rows.map((row) => (
        <div key={row.level} className="flex items-center gap-3">
          <Badge
            variant="outline"
            className="min-w-10 justify-center rounded-full px-2 font-normal"
          >
            {lang ? formatLevelLabel(lang, row.level) : row.level}
          </Badge>
          <div className="flex-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-foreground/70"
                style={{ width: `${row.percent}%` }}
              />
            </div>
          </div>
          <span className="w-24 text-right text-xs tabular-nums text-muted-foreground">
            {row.mastered}/{row.total}
            {!compact && (
              <span className="ml-1 text-foreground">{row.percent}%</span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

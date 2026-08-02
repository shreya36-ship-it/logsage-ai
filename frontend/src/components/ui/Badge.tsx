import { clsx } from "clsx";
import type { LogLevel } from "@/types";

const levelColors: Record<LogLevel, string> = {
  DEBUG: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  INFO: "bg-primary/15 text-blue-300 border-primary/30",
  WARNING: "bg-warning/15 text-amber-300 border-warning/30",
  ERROR: "bg-danger/15 text-red-300 border-danger/30",
  CRITICAL: "bg-danger/25 text-red-200 border-danger/50",
};

export function LevelBadge({ level }: { level: LogLevel }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold tracking-wide",
        levelColors[level]
      )}
    >
      {level}
    </span>
  );
}

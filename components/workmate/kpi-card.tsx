import * as React from "react"
import { cn } from "@/lib/utils"

interface KpiCardProps {
  label: string
  value: string
  meta: string
  delta?: string
  deltaTone?: "positive" | "neutral"
  icon: React.ReactNode
}

export function KpiCard({
  label,
  value,
  meta,
  delta,
  deltaTone = "neutral",
  icon,
}: KpiCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-text-secondary">
          {label}
        </span>
        <span className="text-text-tertiary">{icon}</span>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-[28px] leading-[1.15] font-semibold tracking-[-0.025em] text-text-primary tabular-nums">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "font-mono text-[11.5px] font-medium tabular-nums",
              deltaTone === "positive"
                ? "text-status-active"
                : "text-text-tertiary"
            )}
          >
            {delta}
          </span>
        )}
      </div>

      <p className="mt-2 text-xs text-text-tertiary">{meta}</p>
    </div>
  )
}

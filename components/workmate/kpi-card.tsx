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
    <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-text-secondary">
          {label}
        </span>
        <span className="flex size-8 items-center justify-center rounded-lg border border-primary/10 bg-primary-subtle text-primary [&_svg]:size-4">
          {icon}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span className="text-[28px] leading-[1.15] font-semibold tracking-[-0.025em] text-text-primary tabular-nums">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "rounded-full border px-1.5 py-0.5 text-[11px] leading-none font-medium tabular-nums",
              deltaTone === "positive"
                ? "border-status-active-border bg-status-active-bg text-status-active"
                : "border-status-draft-border bg-status-draft-bg text-status-draft"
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

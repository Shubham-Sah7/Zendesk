"use client"

import * as React from "react"
import { BookOpen, Cpu, GitBranch } from "lucide-react"

import type {
  ActivityCategory,
  ActivityEvent,
  NavSectionId,
} from "@/lib/workmate-data"

const ACTIVITY_ICONS: Record<
  ActivityCategory,
  React.ComponentType<{ className?: string }>
> = {
  agent: Cpu,
  knowledge: BookOpen,
  workflow: GitBranch,
}

interface RecentActivityProps {
  activities: ActivityEvent[]
  onNavigate?: (section: NavSectionId) => void
}

export function RecentActivity({
  activities,
  onNavigate,
}: RecentActivityProps) {
  return (
    <section
      aria-label="Recent activity"
      className="flex h-full flex-col justify-between rounded-xl border border-border bg-card shadow-card"
    >
      <div>
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
              Recent activity
            </h2>
            <p className="mt-0.5 text-xs text-text-tertiary">
              Latest workspace updates
            </p>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate("analytics")}
              className="text-xs font-medium text-primary hover:underline"
            >
              View log
            </button>
          )}
        </div>

        <ul className="divide-y divide-border">
          {activities.slice(0, 4).map((activity) => {
            const Icon = ACTIVITY_ICONS[activity.category]
            return (
              <li
                key={activity.id}
                className="flex items-start gap-3 px-5 py-3.5"
              >
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-text-secondary">
                  <Icon className="size-3.5 stroke-[1.75]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] leading-snug font-medium text-text-primary">
                    {activity.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                    {activity.detail}
                  </p>
                  <p className="mt-1.5 text-[11px] text-text-tertiary">
                    {activity.timestamp} · {activity.actor}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="border-t border-border bg-surface/60 px-5 py-2.5 text-[11.5px] text-text-tertiary">
        Audit events synced across Slack, Okta &amp; Confluence
      </div>
    </section>
  )
}

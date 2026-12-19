"use client"

import * as React from "react"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"
import type { UsageDayPoint } from "@/lib/workmate-data"

type MetricView = "combined" | "conversations" | "resolution"

const chartConfig = {
  conversations: {
    label: "Conversations",
    color: "#9cc22a",
  },
  resolutionRate: {
    label: "AI resolution trend",
    color: "#334155",
  },
} satisfies ChartConfig

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{
    dataKey?: string
    value?: number
    payload?: UsageDayPoint
  }>
}

function UsageChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) {
    return null
  }

  const point = payload[0]?.payload
  if (!point) {
    return null
  }

  return (
    <div className="min-w-48 rounded-xl border border-border bg-card p-3 text-xs shadow-card shadow-sm">
      <div className="border-b border-border pb-1.5 font-medium text-text-primary">
        {point.dayLabel}
      </div>
      <div className="mt-2 space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-text-secondary">
            <span className="size-2 rounded-full bg-primary" />
            Conversations
          </span>
          <span className="font-semibold text-text-primary tabular-nums">
            {point.conversations.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-text-secondary">
            <span className="size-2 rounded-full bg-[#334155]" />
            AI resolution rate
          </span>
          <span className="font-semibold text-text-primary tabular-nums">
            {point.resolutionRate}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 pt-0.5 text-[11px] text-text-tertiary">
          <span>Escalated to human</span>
          <span className="tabular-nums">{point.escalated}</span>
        </div>
      </div>
    </div>
  )
}

interface UsageAnalyticsChartProps {
  data: UsageDayPoint[]
}

export function UsageAnalyticsChart({ data }: UsageAnalyticsChartProps) {
  const [view, setView] = React.useState<MetricView>("combined")

  const showConversations = view === "combined" || view === "conversations"
  const showResolution = view === "combined" || view === "resolution"

  const totalConversations = data.reduce((sum, d) => sum + d.conversations, 0)
  const latestResolution = data[data.length - 1]?.resolutionRate ?? 78
  const firstResolution = data[0]?.resolutionRate ?? 75
  const resolutionDelta = latestResolution - firstResolution

  return (
    <section
      aria-label="Usage analytics"
      className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-card"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
            Usage analytics
          </h2>
          <p className="mt-0.5 text-xs text-text-tertiary">
            Conversations and AI resolution trend over the last 7 days
          </p>
        </div>

        {/* View Switcher */}
        <div
          role="tablist"
          aria-label="Analytics metric filter"
          className="inline-flex items-center rounded-md border border-border bg-surface p-0.5"
        >
          {(
            [
              { id: "combined", label: "Combined" },
              { id: "conversations", label: "Conversations" },
              { id: "resolution", label: "Resolution" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={view === tab.id}
              onClick={() => setView(tab.id)}
              className={cn(
                "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                view === tab.id
                  ? "bg-card text-text-primary shadow-2xs"
                  : "text-text-tertiary hover:text-text-secondary"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Legend Row */}
      <div className="mt-4 flex flex-wrap items-center gap-5 border-b border-border pb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-3.5 rounded-full bg-primary" />
          <span className="text-text-secondary">Conversations</span>
          <span className="font-semibold text-text-primary tabular-nums">
            {totalConversations.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-3.5 border-t-2 border-dashed border-[#334155]" />
          <span className="text-text-secondary">AI resolution trend</span>
          <span className="font-semibold text-text-primary tabular-nums">
            {latestResolution}%
          </span>
          <span className="text-[11px] font-medium text-status-active tabular-nums">
            +{resolutionDelta} pts
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="mt-4 flex min-h-[230px] flex-1 flex-col">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto min-h-[230px] w-full flex-1"
        >
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="#e5e7eb"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              tick={{ fill: "#6b7280", fontSize: 11.5 }}
            />
            {showConversations && (
              <YAxis
                yAxisId="left"
                domain={[0, 480]}
                ticks={[0, 120, 240, 360, 480]}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                tick={{ fill: "#6b7280", fontSize: 11.5 }}
              />
            )}
            {showResolution && (
              <YAxis
                yAxisId="right"
                orientation={showConversations ? "right" : "left"}
                domain={[65, 90]}
                ticks={[65, 75, 85, 90]}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                tickFormatter={(value) => `${value}%`}
                tick={{ fill: "#6b7280", fontSize: 11.5 }}
              />
            )}
            <ChartTooltip content={<UsageChartTooltip />} />
            {showConversations && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="conversations"
                name="Conversations"
                stroke="#9cc22a"
                fill="#9cc22a"
                fillOpacity={0.07}
                isAnimationActive={false}
                strokeWidth={2}
                dot={{ r: 3, fill: "#9cc22a", strokeWidth: 0 }}
                activeDot={{
                  r: 5,
                  fill: "#9cc22a",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
              />
            )}
            {showResolution && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="resolutionRate"
                name="AI resolution trend"
                stroke="#334155"
                strokeWidth={1.75}
                strokeDasharray="4 4"
                isAnimationActive={false}
                dot={{
                  r: 3,
                  fill: "#ffffff",
                  stroke: "#334155",
                  strokeWidth: 1.75,
                }}
                activeDot={{
                  r: 5,
                  fill: "#334155",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
              />
            )}
          </ComposedChart>
        </ChartContainer>
      </div>
    </section>
  )
}

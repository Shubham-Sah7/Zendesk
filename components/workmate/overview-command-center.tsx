"use client"

import * as React from "react"
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  GitBranch,
  KeyRound,
  UserRound,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { Button } from "@/components/ui/button"
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"
import type {
  ActivityCategory,
  ActivityEvent,
  AIAgent,
  UsageDayPoint,
  WorkspaceViewId,
} from "@/lib/workmate-data"

import { AgentAvatar } from "./agent-avatar"
import { BrandLogo } from "./brand-logo"

interface OverviewCommandCenterProps {
  agents: AIAgent[]
  activities: ActivityEvent[]
  usageData: UsageDayPoint[]
  onSelectAgent: (agent: AIAgent) => void
  onNavigate: (view: WorkspaceViewId) => void
}

const volumeChartConfig = {
  resolved: { label: "Resolved by AI", color: "#2563eb" },
  escalated: { label: "Escalated to human", color: "#cbd5e1" },
} satisfies ChartConfig

const CHANNEL_MIX = [
  { id: "int-slack", name: "Slack", share: 54 },
  { id: "int-teams", name: "Microsoft Teams", share: 33 },
  { id: "web", name: "Web portal", share: 13 },
] as const

const ACTIVITY_ICON: Record<
  ActivityCategory,
  React.ComponentType<{ className?: string }>
> = {
  agent: Bot,
  knowledge: BookOpen,
  workflow: GitBranch,
}

type AttentionTone = "danger" | "warning" | "info"

interface AttentionItem {
  id: string
  tone: AttentionTone
  icon: React.ComponentType<{ className?: string }>
  title: string
  detail: string
  action: string
  target: WorkspaceViewId
}

const TONE_STYLES: Record<AttentionTone, string> = {
  danger: "border-status-failed-border bg-status-failed-bg text-status-failed",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  info: "border-status-syncing-border bg-status-syncing-bg text-status-syncing",
}

interface VolumeTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: UsageDayPoint & { resolved: number } }>
}

function VolumeTooltip({ active, payload }: VolumeTooltipProps) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  return (
    <div className="min-w-44 rounded-lg border border-border bg-card p-3 text-xs shadow-card-hover">
      <div className="font-medium text-text-primary">{point.dayLabel}</div>
      <div className="mt-2 space-y-1.5">
        <Row color="bg-primary" label="Resolved by AI" value={point.resolved} />
        <Row color="bg-slate-300" label="Escalated" value={point.escalated} />
        <div className="flex justify-between border-t border-border pt-1.5 text-text-tertiary">
          <span>Total</span>
          <span className="tabular-nums">{point.conversations}</span>
        </div>
      </div>
    </div>
  )
}

function Row({
  color,
  label,
  value,
}: {
  color: string
  label: string
  value: number
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="flex items-center gap-1.5 text-text-secondary">
        <span className={cn("size-2 rounded-sm", color)} />
        {label}
      </span>
      <span className="font-semibold text-text-primary tabular-nums">
        {value}
      </span>
    </div>
  )
}

export function OverviewCommandCenter({
  agents,
  activities,
  usageData,
  onSelectAgent,
  onNavigate,
}: OverviewCommandCenterProps) {
  const volume = React.useMemo(
    () =>
      usageData.map((d) => ({ ...d, resolved: d.conversations - d.escalated })),
    [usageData]
  )
  const totalConversations = usageData.reduce((s, d) => s + d.conversations, 0)
  const totalEscalated = usageData.reduce((s, d) => s + d.escalated, 0)
  const resolvedByAi = totalConversations - totalEscalated
  const resolutionRate = Math.round((resolvedByAi / totalConversations) * 100)
  const hoursSaved = Math.round((resolvedByAi * 6) / 60)

  const activeAgents = agents.filter((a) => a.status === "Active")
  const draftAgents = agents.filter((a) => a.status === "Draft")
  const rankedAgents = [...agents].sort(
    (a, b) => b.conversations - a.conversations
  )
  const maxConversations = Math.max(1, ...agents.map((a) => a.conversations))

  const attention: AttentionItem[] = [
    {
      id: "escalations",
      tone: "danger",
      icon: UserRound,
      title: "12 escalations waiting for a human",
      detail: "Oldest has been open for 38 minutes",
      action: "Review",
      target: "conversations",
    },
    {
      id: "okta",
      tone: "warning",
      icon: KeyRound,
      title: "Okta token expires in 3 days",
      detail: "Software access workflows will pause",
      action: "Renew",
      target: "integrations",
    },
    ...draftAgents.slice(0, 1).map<AttentionItem>((agent) => ({
      id: `draft-${agent.id}`,
      tone: "info",
      icon: Bot,
      title: `${agent.name} is still a draft`,
      detail: "Finish setup and publish to start answering",
      action: "Finish setup",
      target: "ai-agents",
    })),
    {
      id: "kb",
      tone: "warning",
      icon: AlertTriangle,
      title: "Leave policy article is 9 months old",
      detail: "Linked to 41 unresolved HR questions",
      action: "Update",
      target: "knowledge-sources",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stat band: one hero metric + supporting metrics */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 overflow-hidden rounded-xl border border-border bg-card shadow-card lg:grid-cols-12"
      >
        <div className="border-b border-border p-6 lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-text-secondary">
              AI resolution rate · last 7 days
            </span>
            <span className="rounded-full border border-status-active-border bg-status-active-bg px-1.5 py-0.5 text-[11px] leading-none font-medium text-status-active">
              +4.2 pts
            </span>
          </div>
          <div className="mt-3 flex items-end gap-3">
            <span className="text-[44px] leading-none font-semibold tracking-[-0.03em] text-text-primary tabular-nums">
              {resolutionRate}%
            </span>
            <span className="pb-1 text-xs text-text-tertiary">
              {resolvedByAi.toLocaleString()} of{" "}
              {totalConversations.toLocaleString()} conversations
            </span>
          </div>
          <div
            className="mt-5 flex h-2 overflow-hidden rounded-full bg-slate-300"
            role="img"
            aria-label={`${resolutionRate}% resolved by AI, ${100 - resolutionRate}% escalated`}
          >
            <div
              className="bg-primary"
              style={{ width: `${resolutionRate}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11.5px] text-text-tertiary">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-sm bg-primary" /> Resolved by AI
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-sm bg-slate-300" /> Escalated to
              human
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-border sm:grid-cols-4 sm:divide-x lg:col-span-7">
          {[
            {
              label: "Conversations",
              value: totalConversations.toLocaleString(),
              delta: "+12.4%",
            },
            {
              label: "Live agents",
              value: String(activeAgents.length),
              delta: `${draftAgents.length} draft`,
              neutral: true,
            },
            { label: "First response", value: "12s", delta: "−3s" },
            { label: "Hours saved", value: `${hoursSaved}h`, delta: "+18%" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col justify-center p-6">
              <span className="text-[12.5px] text-text-tertiary">
                {stat.label}
              </span>
              <span className="mt-2 text-[26px] leading-none font-semibold tracking-[-0.025em] text-text-primary tabular-nums">
                {stat.value}
              </span>
              <span
                className={cn(
                  "mt-2 text-[11.5px] font-medium tabular-nums",
                  stat.neutral ? "text-text-tertiary" : "text-status-active"
                )}
              >
                {stat.delta}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Attention queue + volume chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section
          aria-label="Needs attention"
          className="rounded-xl border border-border bg-card shadow-card xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
                Needs attention
              </h2>
              <p className="mt-0.5 text-xs text-text-tertiary">
                Things blocking employees right now
              </p>
            </div>
            <span className="flex size-6 items-center justify-center rounded-full bg-status-failed text-[11px] font-semibold text-white tabular-nums">
              {attention.length}
            </span>
          </div>
          <ul className="divide-y divide-border">
            {attention.map((item) => {
              const Icon = item.icon
              return (
                <li
                  key={item.id}
                  className="flex items-center gap-3 px-5 py-3.5"
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                      TONE_STYLES[item.tone]
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium text-text-primary">
                      {item.title}
                    </div>
                    <div className="truncate text-xs text-text-tertiary">
                      {item.detail}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate(item.target)}
                    className="h-7 shrink-0 px-2.5 text-xs"
                  >
                    {item.action}
                  </Button>
                </li>
              )
            })}
          </ul>
        </section>

        <section
          aria-label="Conversation volume"
          className="rounded-xl border border-border bg-card p-5 shadow-card xl:col-span-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
                Conversation volume
              </h2>
              <p className="mt-0.5 text-xs text-text-tertiary">
                Daily conversations split by who resolved them
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-text-secondary">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-sm bg-primary" /> AI
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-sm bg-slate-300" /> Human
              </span>
            </div>
          </div>
          <ChartContainer
            config={volumeChartConfig}
            className="mt-4 aspect-auto h-[250px] w-full"
          >
            <BarChart
              data={volume}
              margin={{ top: 4, right: 4, left: -18, bottom: 0 }}
              barCategoryGap="28%"
            >
              <CartesianGrid vertical={false} stroke="#eef0f3" />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                tick={{ fill: "#6b7280", fontSize: 11.5 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                tick={{ fill: "#6b7280", fontSize: 11.5 }}
              />
              <ChartTooltip
                cursor={{ fill: "#f3f4f6" }}
                content={<VolumeTooltip />}
              />
              <Bar
                dataKey="resolved"
                stackId="v"
                fill="#2563eb"
                isAnimationActive={false}
              />
              <Bar
                dataKey="escalated"
                stackId="v"
                fill="#cbd5e1"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        </section>
      </div>

      {/* Agent leaderboard + channel mix / timeline */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section
          aria-label="Agent leaderboard"
          className="overflow-hidden rounded-xl border border-border bg-card shadow-card xl:col-span-8"
        >
          <div className="flex items-center justify-between px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
                Agent leaderboard
              </h2>
              <p className="mt-0.5 text-xs text-text-tertiary">
                Ranked by conversations handled this week
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("ai-agents")}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              All agents
              <ArrowRight className="size-3.5" />
            </button>
          </div>
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-y border-border bg-surface text-[11.5px] font-medium text-text-tertiary">
                <th scope="col" className="px-5 py-2.5 font-medium">
                  Agent
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  Conversations
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  Resolution
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  Avg reply
                </th>
                <th scope="col" className="px-5 py-2.5 text-right font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rankedAgents.map((agent, index) => (
                <tr
                  key={agent.id}
                  tabIndex={0}
                  onClick={() => onSelectAgent(agent)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      onSelectAgent(agent)
                    }
                  }}
                  className="cursor-pointer transition-colors hover:bg-surface focus-visible:bg-surface focus-visible:outline-none"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="w-4 text-xs text-text-tertiary tabular-nums">
                        {index + 1}
                      </span>
                      <AgentAvatar avatarId={agent.avatarId} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate font-medium text-text-primary">
                          {agent.name}
                        </div>
                        <div className="truncate text-xs text-text-tertiary">
                          {agent.domain}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-11 text-text-primary tabular-nums">
                        {agent.conversations.toLocaleString()}
                      </span>
                      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                        <span
                          className="block h-full rounded-full bg-primary/70"
                          style={{
                            width: `${(agent.conversations / maxConversations) * 100}%`,
                          }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-text-primary tabular-nums">
                    {agent.status === "Draft"
                      ? "—"
                      : `${agent.resolutionRate}%`}
                  </td>
                  <td className="px-3 py-3 text-text-secondary tabular-nums">
                    {agent.status === "Draft"
                      ? "—"
                      : `${agent.avgResponseSeconds}s`}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                        agent.status === "Active"
                          ? "border-status-active-border bg-status-active-bg text-status-active"
                          : "border-status-draft-border bg-status-draft-bg text-status-draft"
                      )}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {agent.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="space-y-6 xl:col-span-4">
          <section
            aria-label="Channel mix"
            className="rounded-xl border border-border bg-card p-5 shadow-card"
          >
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
              Where employees ask
            </h2>
            <p className="mt-0.5 text-xs text-text-tertiary">
              Share of conversations by channel
            </p>
            <ul className="mt-4 space-y-3.5">
              {CHANNEL_MIX.map((channel) => (
                <li key={channel.id} className="flex items-center gap-3">
                  {channel.id === "web" ? (
                    <span className="flex size-5 items-center justify-center text-text-secondary">
                      <ArrowUpRight className="size-4" />
                    </span>
                  ) : (
                    <BrandLogo
                      integrationId={channel.id}
                      name={channel.name}
                      className="size-5"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-[13px]">
                      <span className="text-text-primary">{channel.name}</span>
                      <span className="font-medium text-text-primary tabular-nums">
                        {channel.share}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${channel.share}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-label="Recent activity"
            className="rounded-xl border border-border bg-card p-5 shadow-card"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
                Timeline
              </h2>
              <span className="text-xs text-text-tertiary">Today</span>
            </div>
            <ol className="relative mt-4 space-y-4 before:absolute before:top-1 before:bottom-1 before:left-[11px] before:w-px before:bg-border">
              {activities.slice(0, 4).map((event) => {
                const Icon = ACTIVITY_ICON[event.category]
                return (
                  <li key={event.id} className="relative flex gap-3">
                    <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-card text-text-secondary">
                      <Icon className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-text-primary">
                        {event.title}
                      </div>
                      <div className="text-xs text-text-secondary">
                        {event.detail}
                      </div>
                      <div className="mt-0.5 text-[11px] text-text-tertiary">
                        {event.timestamp} · {event.actor}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        </div>
      </div>
    </div>
  )
}

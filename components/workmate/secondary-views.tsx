"use client"

import * as React from "react"
import { CheckCircle2, MessageSquare, Plus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import {
  CHANNEL_ANALYTICS,
  INTEGRATIONS,
  RECENT_CONVERSATIONS,
  TOPIC_ANALYTICS,
  type AIAgent,
  type ConversationItem,
  type IntegrationItem,
  type NavSectionId,
  type UsageDayPoint,
} from "@/lib/workmate-data"
import { AgentCard } from "./agent-card"
import { BrandLogo } from "./brand-logo"
import { UsageAnalyticsChart } from "./usage-analytics-chart"

interface SecondaryViewProps {
  section: Exclude<NavSectionId, "overview" | "knowledge-sources" | "workflows">
  agents: AIAgent[]
  usageData: UsageDayPoint[]
  onSelectAgent: (agent: AIAgent) => void
  onOpenCreateAgent: () => void
  onOpenChannelDeployment: () => void
}

export function SecondaryView({
  section,
  agents,
  usageData,
  onSelectAgent,
  onOpenCreateAgent,
  onOpenChannelDeployment,
}: SecondaryViewProps) {
  const [agentFilter, setAgentFilter] = React.useState<
    "All" | "Active" | "Draft"
  >("All")
  const [integrations, setIntegrations] =
    React.useState<IntegrationItem[]>(INTEGRATIONS)
  const [selectedConversation, setSelectedConversation] =
    React.useState<ConversationItem | null>(null)

  if (section === "ai-agents") {
    const filteredAgents =
      agentFilter === "All"
        ? agents
        : agents.filter((a) => a.status === agentFilter)

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">
              AI Agents
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Manage autonomous agents handling employee IT, HR, and finance
              requests.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-md border border-border bg-surface p-0.5">
              {(["All", "Active", "Draft"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setAgentFilter(tab)}
                  className={cn(
                    "rounded px-3 py-1 text-xs font-medium transition-colors",
                    agentFilter === tab
                      ? "bg-card text-text-primary shadow-2xs"
                      : "text-text-tertiary hover:text-text-secondary"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
            <Button
              type="button"
              onClick={onOpenCreateAgent}
              className="h-9 bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              <Plus className="size-4" />
              Create AI Agent
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredAgents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} onSelect={onSelectAgent} />
          ))}
        </div>
      </div>
    )
  }

  if (section === "integrations") {
    function handleIntegrationAction(item: IntegrationItem) {
      if (item.id === "int-slack" || item.id === "int-teams") {
        onOpenChannelDeployment()
        return
      }
      setIntegrations((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? {
                ...row,
                status: row.status === "Connected" ? "Available" : "Connected",
              }
            : row
        )
      )
      toast.success(
        item.status === "Connected"
          ? `${item.name} settings updated`
          : `${item.name} connected to WorkMate AI`
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">
              Integrations
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Connected messaging channels (Slack &amp; Microsoft Teams),
              identity providers, and HR/IT systems.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={onOpenChannelDeployment}
            className="h-9 self-start border-border bg-card text-xs font-medium text-text-primary hover:bg-surface"
          >
            Manage channel deployment
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {integrations.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-card"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <BrandLogo integrationId={item.id} name={item.name} />
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">
                        {item.name}
                      </h3>
                      <p className="text-xs text-text-tertiary">
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[11px] font-medium",
                      item.status === "Connected"
                        ? "border-status-active-border bg-status-active-bg text-status-active"
                        : "border-border bg-surface text-text-secondary"
                    )}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                  {item.description}
                </p>
              </div>
              <div className="mt-4 border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => handleIntegrationAction(item)}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  {item.id === "int-slack" || item.id === "int-teams"
                    ? "Configure channel deployment"
                    : item.status === "Connected"
                      ? "Configure connection"
                      : "Connect integration"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (section === "conversations") {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">
            Conversations
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Recent employee support sessions across Slack, Microsoft Teams, and
            the internal web portal. Click any row to inspect the transcript.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs font-medium text-text-secondary">
              <tr>
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Topic</th>
                <th className="px-5 py-3">AI Agent</th>
                <th className="px-5 py-3">Response</th>
                <th className="px-5 py-3">Outcome</th>
                <th className="px-5 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {RECENT_CONVERSATIONS.map((conv) => (
                <tr
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className="cursor-pointer transition-colors hover:bg-surface/60"
                >
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-text-primary">
                      {conv.employee}
                    </div>
                    <div className="text-xs text-text-tertiary">
                      {conv.department}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-text-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare className="size-3.5 text-text-tertiary" />
                      {conv.topic}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-text-primary">
                    {conv.agent}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-text-secondary tabular-nums">
                    {conv.responseTime}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                        conv.status === "Resolved by AI"
                          ? "border-status-active-border bg-status-active-bg text-status-active"
                          : "border-status-draft-border bg-status-draft-bg text-status-draft"
                      )}
                    >
                      {conv.status === "Resolved by AI" && (
                        <CheckCircle2 className="size-3" />
                      )}
                      {conv.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-text-tertiary">
                    {conv.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Dialog
          open={Boolean(selectedConversation)}
          onOpenChange={(open) => {
            if (!open) setSelectedConversation(null)
          }}
        >
          <DialogContent className="border border-border bg-card sm:max-w-lg">
            {selectedConversation && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-base font-semibold text-text-primary">
                    {selectedConversation.topic}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-text-secondary">
                    {selectedConversation.employee} (
                    {selectedConversation.department}) ·{" "}
                    {selectedConversation.agent} ·{" "}
                    {selectedConversation.timestamp}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 text-xs">
                  <div className="rounded-lg border border-border bg-surface p-3.5">
                    <div className="font-medium text-text-tertiary">
                      Employee ({selectedConversation.employee})
                    </div>
                    <p className="mt-1 text-[13px] text-text-primary">
                      Hi, I need help with: {selectedConversation.topic}.
                    </p>
                  </div>
                  <div className="rounded-lg border border-primary/20 bg-primary-subtle/40 p-3.5">
                    <div className="font-medium text-text-secondary">
                      {selectedConversation.agent} · Response in{" "}
                      {selectedConversation.responseTime}
                    </div>
                    <p className="mt-1 text-[13px] text-text-primary">
                      {selectedConversation.status === "Resolved by AI"
                        ? "I checked our approved company policy and completed your request automatically."
                        : "This requires specialist review. I've escalated this thread to the on-call team with full context."}
                    </p>
                  </div>
                </div>

                <DialogFooter className="border-t border-border bg-surface/60">
                  <Button
                    type="button"
                    onClick={() => setSelectedConversation(null)}
                    className="bg-primary text-primary-foreground hover:bg-primary-hover"
                  >
                    Close
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  if (section === "analytics") {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">
            Analytics
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Support volume, channel adoption, topic deflection efficiency, and
            response SLA performance.
          </p>
        </div>

        <UsageAnalyticsChart data={usageData} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-border bg-card p-5 shadow-card">
            <h3 className="text-[15px] font-semibold text-text-primary">
              Channel adoption &amp; resolution
            </h3>
            <p className="mt-0.5 text-xs text-text-tertiary">
              Conversations across Slack, Microsoft Teams, and Web Portal
            </p>
            <div className="mt-4 space-y-4">
              {CHANNEL_ANALYTICS.map((item) => {
                const widthPct = Math.round((item.conversations / 2480) * 100)
                return (
                  <div key={item.channel} className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-text-primary">
                        {item.channel}
                      </span>
                      <span className="text-text-secondary tabular-nums">
                        {item.conversations.toLocaleString()} (
                        {item.resolutionRate}% AI resolved)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-5 shadow-card">
            <h3 className="text-[15px] font-semibold text-text-primary">
              Top support topics
            </h3>
            <p className="mt-0.5 text-xs text-text-tertiary">
              Deflection performance by employee request category
            </p>
            <div className="mt-4 divide-y divide-border">
              {TOPIC_ANALYTICS.map((row) => (
                <div
                  key={row.topic}
                  className="flex items-center justify-between py-2.5 text-xs first:pt-0 last:pb-0"
                >
                  <div>
                    <div className="font-medium text-text-primary">
                      {row.topic}
                    </div>
                    <div className="text-[11px] text-text-tertiary">
                      {row.volume} conversations
                    </div>
                  </div>
                  <span className="rounded-full border border-status-active-border bg-status-active-bg px-2 py-0.5 text-[11px] font-medium text-status-active tabular-nums">
                    {row.aiResolved}% resolved
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">
          Settings
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Workspace governance, SSO configuration, and escalation policies for
          Acme Corp.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <h3 className="text-sm font-semibold text-text-primary">
            Workspace Identity
          </h3>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex justify-between border-b border-border pb-2">
              <dt className="text-text-tertiary">Organization</dt>
              <dd className="font-medium text-text-primary">Acme Corp</dd>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <dt className="text-text-tertiary">Primary Admin</dt>
              <dd className="font-medium text-text-primary">Alex Morgan</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-text-tertiary">Plan</dt>
              <dd className="font-medium text-text-primary">
                Enterprise Annual
              </dd>
            </div>
          </dl>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <h3 className="text-sm font-semibold text-text-primary">
            Security &amp; Guardrails
          </h3>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex justify-between border-b border-border pb-2">
              <dt className="text-text-tertiary">SAML / Okta SSO</dt>
              <dd className="font-medium text-status-active">Enforced</dd>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <dt className="text-text-tertiary">PII Redaction</dt>
              <dd className="font-medium text-status-active">Enabled</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-text-tertiary">Audit Log Retention</dt>
              <dd className="font-medium text-text-primary">365 days</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}

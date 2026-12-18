"use client"

import * as React from "react"
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Globe,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { ChannelDeploymentConfig } from "@/lib/workmate-data"
import { AgentAvatar } from "./agent-avatar"
import { BrandLogo } from "./brand-logo"

interface DeployChannelsViewProps {
  agentName: string
  agentAvatarId: string
  config: ChannelDeploymentConfig
  onConfigChange: React.Dispatch<React.SetStateAction<ChannelDeploymentConfig>>
  onBackToTest: () => void
  onNavigateCreateAgent: () => void
  onNavigateAgents: () => void
  onSaveDraft: () => void
  onDeployLive: () => void
}

const SLACK_CHANNEL_OPTIONS = [
  "#ask-it",
  "#it-helpdesk",
  "#new-hires",
  "Direct Messages (DM)",
]

const TEAMS_CHANNEL_OPTIONS = [
  "IT & Security > Help Desk",
  "All Company > Ask IT",
  "1:1 Teams Chat App",
]

function SlackLogo() {
  return <BrandLogo integrationId="int-slack" name="Slack" className="size-9" />
}

function TeamsLogo() {
  return (
    <BrandLogo
      integrationId="int-teams"
      name="Microsoft Teams"
      className="size-9"
    />
  )
}

export function DeployChannelsView({
  agentName,
  agentAvatarId,
  config,
  onConfigChange,
  onBackToTest,
  onNavigateCreateAgent,
  onNavigateAgents,
  onSaveDraft,
  onDeployLive,
}: DeployChannelsViewProps) {
  const [previewTab, setPreviewTab] = React.useState<"slack" | "teams">("slack")
  const [simulatedApprovalSent, setSimulatedApprovalSent] =
    React.useState(false)

  function toggleSlackChannel(channel: string) {
    onConfigChange((prev) => ({
      ...prev,
      slackChannels: prev.slackChannels.includes(channel)
        ? prev.slackChannels.filter((c) => c !== channel)
        : [...prev.slackChannels, channel],
    }))
  }

  function toggleTeamsChannel(channel: string) {
    onConfigChange((prev) => ({
      ...prev,
      teamsChannels: prev.teamsChannels.includes(channel)
        ? prev.teamsChannels.filter((c) => c !== channel)
        : [...prev.teamsChannels, channel],
    }))
  }

  const activeChannelCount =
    (config.slackEnabled ? config.slackChannels.length : 0) +
    (config.teamsEnabled ? config.teamsChannels.length : 0) +
    (config.webPortalEnabled ? 1 : 0)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-text-tertiary"
          >
            <button
              type="button"
              onClick={onNavigateAgents}
              className="transition-colors hover:text-text-primary"
            >
              AI Agents
            </button>
            <ChevronRight className="size-3.5 text-text-tertiary" />
            <button
              type="button"
              onClick={onNavigateCreateAgent}
              className="transition-colors hover:text-text-primary"
            >
              {agentName}
            </button>
            <ChevronRight className="size-3.5 text-text-tertiary" />
            <span className="text-text-primary">Deploy Channels</span>
          </nav>

          <h2 className="mt-2.5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-text-primary">
            Deploy to employee channels
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Streamline deployment across Slack, Microsoft Teams, and your
            internal portal.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start">
          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs">
            <span className="text-text-tertiary">Active endpoints:</span>
            <span className="font-semibold text-text-primary tabular-nums">
              {activeChannelCount}
            </span>
          </div>
          <Button
            type="button"
            disabled={activeChannelCount === 0}
            onClick={onDeployLive}
            className="h-9 bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
          >
            <Check className="size-4" />
            Go Live in Channels
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column — Channel Configurations */}
        <div className="space-y-6 lg:col-span-7">
          {/* Slack Deployment */}
          <section className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <SlackLogo />
                <div>
                  <h3 className="text-[15px] font-semibold text-text-primary">
                    Slack
                  </h3>
                  <p className="text-xs text-text-tertiary">
                    {config.slackWorkspace} · Connected via OAuth
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "text-xs font-medium",
                    config.slackEnabled
                      ? "text-status-active"
                      : "text-text-tertiary"
                  )}
                >
                  {config.slackEnabled ? "Enabled" : "Disabled"}
                </span>
                <Switch
                  checked={config.slackEnabled}
                  onCheckedChange={(checked) =>
                    onConfigChange((prev) => ({
                      ...prev,
                      slackEnabled: checked,
                    }))
                  }
                  className="data-unchecked:bg-border-strong"
                />
              </div>
            </div>

            {config.slackEnabled && (
              <div className="mt-4 space-y-4">
                <div>
                  <div className="mb-2 text-xs font-medium text-text-primary">
                    Deploy in Slack channels
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {SLACK_CHANNEL_OPTIONS.map((channel) => {
                      const checked = config.slackChannels.includes(channel)
                      return (
                        <button
                          key={channel}
                          type="button"
                          onClick={() => toggleSlackChannel(channel)}
                          className={cn(
                            "flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors",
                            checked
                              ? "border-primary/40 bg-primary-subtle/35 text-text-primary"
                              : "border-border bg-background text-text-secondary hover:bg-surface"
                          )}
                        >
                          <span className="font-medium">{channel}</span>
                          <span
                            className={cn(
                              "flex size-4 items-center justify-center rounded border",
                              checked
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border-strong bg-background"
                            )}
                          >
                            {checked && (
                              <Check className="size-3 stroke-[2.5]" />
                            )}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-2 border-t border-border pt-4">
                  <div className="text-xs font-medium text-text-primary">
                    Response trigger mode
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(
                      [
                        {
                          id: "all",
                          label: "Auto-reply in support channels",
                          detail:
                            "Answers new employee questions automatically.",
                        },
                        {
                          id: "mention",
                          label: "Respond only when @mentioned",
                          detail: "Waits for @WorkMate tag before replying.",
                        },
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          onConfigChange((prev) => ({
                            ...prev,
                            slackTriggerMode: mode.id,
                          }))
                        }
                        className={cn(
                          "rounded-md border p-3 text-left transition-colors",
                          config.slackTriggerMode === mode.id
                            ? "border-primary bg-primary-subtle/40 ring-1 ring-primary"
                            : "border-border bg-card hover:bg-surface"
                        )}
                      >
                        <div className="text-xs font-semibold text-text-primary">
                          {mode.label}
                        </div>
                        <p className="mt-0.5 text-[11px] text-text-secondary">
                          {mode.detail}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Microsoft Teams Deployment */}
          <section className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <TeamsLogo />
                <div>
                  <h3 className="text-[15px] font-semibold text-text-primary">
                    Microsoft Teams
                  </h3>
                  <p className="text-xs text-text-tertiary">
                    {config.teamsTenant} · App Manifest v2.1 synced
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "text-xs font-medium",
                    config.teamsEnabled
                      ? "text-status-active"
                      : "text-text-tertiary"
                  )}
                >
                  {config.teamsEnabled ? "Enabled" : "Disabled"}
                </span>
                <Switch
                  checked={config.teamsEnabled}
                  onCheckedChange={(checked) =>
                    onConfigChange((prev) => ({
                      ...prev,
                      teamsEnabled: checked,
                    }))
                  }
                  className="data-unchecked:bg-border-strong"
                />
              </div>
            </div>

            {config.teamsEnabled && (
              <div className="mt-4 space-y-4">
                <div>
                  <div className="mb-2 text-xs font-medium text-text-primary">
                    Deploy in Microsoft Teams scopes
                  </div>
                  <div className="space-y-2">
                    {TEAMS_CHANNEL_OPTIONS.map((channel) => {
                      const checked = config.teamsChannels.includes(channel)
                      return (
                        <button
                          key={channel}
                          type="button"
                          onClick={() => toggleTeamsChannel(channel)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left text-xs transition-colors",
                            checked
                              ? "border-primary/40 bg-primary-subtle/35 text-text-primary"
                              : "border-border bg-background text-text-secondary hover:bg-surface"
                          )}
                        >
                          <span className="font-medium">{channel}</span>
                          <span
                            className={cn(
                              "flex size-4 items-center justify-center rounded border",
                              checked
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border-strong bg-background"
                            )}
                          >
                            {checked && (
                              <Check className="size-3 stroke-[2.5]" />
                            )}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-md border border-border bg-surface px-3.5 py-2.5">
                  <div>
                    <div className="text-xs font-medium text-text-primary">
                      Interactive Adaptive Cards
                    </div>
                    <p className="text-[11px] text-text-tertiary">
                      Allow managers to approve software access directly inside
                      Teams.
                    </p>
                  </div>
                  <Switch
                    checked={config.teamsAdaptiveCards}
                    onCheckedChange={(checked) =>
                      onConfigChange((prev) => ({
                        ...prev,
                        teamsAdaptiveCards: checked,
                      }))
                    }
                    className="data-unchecked:bg-border-strong"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Employee Web Portal */}
          <section className="flex items-center justify-between rounded-xl border border-border bg-card px-6 py-4 shadow-card">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-md border border-border bg-surface text-text-secondary">
                <Globe className="size-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-text-primary">
                  WorkMate Employee Web Portal
                </h3>
                <p className="text-xs text-text-tertiary">
                  Embed assistant at support.acmecorp.com
                </p>
              </div>
            </div>
            <Switch
              checked={config.webPortalEnabled}
              onCheckedChange={(checked) =>
                onConfigChange((prev) => ({
                  ...prev,
                  webPortalEnabled: checked,
                }))
              }
              className="data-unchecked:bg-border-strong"
            />
          </section>
        </div>

        {/* Right Column — Channel Preview */}
        <aside className="lg:sticky lg:top-22 lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
            <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
              <span className="text-xs font-semibold text-text-primary">
                Channel preview
              </span>

              <div className="inline-flex rounded-md border border-border bg-background p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewTab("slack")}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    previewTab === "slack"
                      ? "bg-surface text-text-primary"
                      : "text-text-tertiary hover:text-text-secondary"
                  )}
                >
                  Slack
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("teams")}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    previewTab === "teams"
                      ? "bg-surface text-text-primary"
                      : "text-text-tertiary hover:text-text-secondary"
                  )}
                >
                  Microsoft Teams
                </button>
              </div>
            </div>

            {previewTab === "slack" ? (
              <div className="space-y-4 bg-background p-5">
                <div className="flex items-center justify-between border-b border-border pb-2.5 text-xs">
                  <span className="font-semibold text-text-primary">
                    {config.slackChannels[0] ?? "#ask-it"}
                  </span>
                  <span className="text-[11px] text-text-tertiary">
                    {config.slackWorkspace}
                  </span>
                </div>

                {/* Slack Employee Message */}
                <div className="flex items-start gap-2.5">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded bg-secondary text-[11px] font-semibold text-text-primary">
                    ML
                  </div>
                  <div className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-text-primary">
                        Maya Lin
                      </span>
                      <span className="text-[10.5px] text-text-tertiary">
                        6:42 PM
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-text-primary">
                      Hi, I need access to Figma for Project Alpha.
                    </p>
                  </div>
                </div>

                {/* Slack AI Agent Reply */}
                <div className="ml-4 flex items-start gap-2.5 border-l-2 border-primary/30 pl-3.5">
                  <AgentAvatar avatarId={agentAvatarId} size="sm" />
                  <div className="flex-1 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-text-primary">
                        {agentName}
                      </span>
                      <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-medium text-text-secondary">
                        APP
                      </span>
                      <span className="text-[10.5px] text-text-tertiary">
                        6:42 PM
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">
                      I can help with that. Figma access for{" "}
                      <strong className="font-medium text-text-primary">
                        Project Alpha
                      </strong>{" "}
                      requires manager approval per IT Access Policy.
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSimulatedApprovalSent(true)}
                        className="rounded border border-primary bg-primary px-2.5 py-1 text-[11.5px] font-medium text-primary-foreground hover:bg-primary-hover"
                      >
                        {simulatedApprovalSent
                          ? "Approval Request Sent"
                          : "Send Approval Request"}
                      </button>
                      <span className="rounded border border-border bg-surface px-2.5 py-1 text-[11.5px] font-medium text-text-secondary">
                        View IT Access Policy
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 bg-background p-5">
                <div className="flex items-center justify-between border-b border-border pb-2.5 text-xs">
                  <span className="font-semibold text-text-primary">
                    {config.teamsChannels[0] ?? "IT & Security > Help Desk"}
                  </span>
                  <span className="text-[11px] text-text-tertiary">
                    Microsoft Teams
                  </span>
                </div>

                {/* Teams Employee Post */}
                <div className="rounded-md border border-border bg-surface/50 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text-primary">
                      Maya Lin
                    </span>
                    <span className="text-[10.5px] text-text-tertiary">
                      6:42 PM
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-text-primary">
                    I need access to Figma for Project Alpha.
                  </p>
                </div>

                {/* Teams Adaptive Card */}
                <div className="rounded-md border border-border bg-card p-4">
                  <div className="flex items-center justify-between border-b border-border pb-2.5">
                    <div className="flex items-center gap-2">
                      <AgentAvatar avatarId={agentAvatarId} size="sm" />
                      <span className="text-xs font-semibold text-text-primary">
                        {agentName} · Adaptive Card
                      </span>
                    </div>
                    <span className="rounded bg-primary-subtle px-2 py-0.5 text-[10.5px] font-medium text-primary">
                      Approval
                    </span>
                  </div>

                  <dl className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-text-tertiary">Application</dt>
                      <dd className="font-medium text-text-primary">
                        Figma Enterprise
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-text-tertiary">Project</dt>
                      <dd className="font-medium text-text-primary">
                        Project Alpha
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-text-tertiary">Approver</dt>
                      <dd className="font-medium text-text-primary">
                        Sarah Chen
                      </dd>
                    </div>
                  </dl>

                  {config.teamsAdaptiveCards && (
                    <div className="mt-3.5 flex items-center gap-2 border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => setSimulatedApprovalSent(true)}
                        className="inline-flex items-center gap-1 rounded bg-primary px-3 py-1.5 text-[11.5px] font-medium text-primary-foreground hover:bg-primary-hover"
                      >
                        <CheckCircle2 className="size-3" />
                        {simulatedApprovalSent ? "Approved" : "Approve Access"}
                      </button>
                      <span className="rounded border border-border bg-surface px-3 py-1.5 text-[11.5px] font-medium text-text-secondary">
                        Decline
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Navigation */}
      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onBackToTest}
          className="h-9 border-border bg-card px-4 text-[13.5px] font-medium text-text-secondary hover:bg-surface hover:text-text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back to Test Agent
        </Button>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onSaveDraft}
            className="h-9 border-border bg-card px-4 text-[13.5px] font-medium text-text-primary hover:bg-surface"
          >
            Save as draft
          </Button>
          <Button
            type="button"
            disabled={activeChannelCount === 0}
            onClick={onDeployLive}
            className="h-9 bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
          >
            <Check className="size-4" />
            Go Live in Selected Channels
          </Button>
        </div>
      </footer>
    </div>
  )
}

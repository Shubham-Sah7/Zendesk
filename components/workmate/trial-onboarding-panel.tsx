"use client"

import * as React from "react"
import { ArrowRight, Check, Clock, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  STARTER_AGENT_TEMPLATES,
  type StarterAgentTemplate,
  type WorkspaceViewId,
} from "@/lib/workmate-data"
import { AgentAvatar } from "./agent-avatar"

export interface TrialChecklistStatus {
  agentCreated: boolean
  knowledgeConnected: boolean
  actionFlowConfigured: boolean
  agentValidated: boolean
  channelDeployed: boolean
}

interface TrialOnboardingPanelProps {
  status: TrialChecklistStatus
  onNavigate: (view: WorkspaceViewId) => void
  onUseTemplate: (template: StarterAgentTemplate) => void
}

export function TrialOnboardingPanel({
  status,
  onNavigate,
  onUseTemplate,
}: TrialOnboardingPanelProps) {
  const steps = [
    {
      id: "step-agent",
      title: "Create your first AI agent",
      detail: "Pick an IT, HR, or Finance template or start from scratch.",
      done: status.agentCreated,
      actionLabel: "Create agent",
      target: "create-agent" as WorkspaceViewId,
    },
    {
      id: "step-knowledge",
      title: "Connect company knowledge sources",
      detail: "Link Google Drive, Notion, Confluence, or upload policy PDFs.",
      done: status.knowledgeConnected,
      actionLabel: "Connect sources",
      target: "knowledge-sources" as WorkspaceViewId,
    },
    {
      id: "step-aaf",
      title: "Configure an Advanced Action Flow (AAF)",
      detail: "Automate manager approvals and Okta or Jira provisioning.",
      done: status.actionFlowConfigured,
      actionLabel: "Build flow",
      target: "workflows" as WorkspaceViewId,
    },
    {
      id: "step-test",
      title: "Validate responses in Conversation Tester",
      detail: "Simulate employee questions and resolve any flagged issues.",
      done: status.agentValidated,
      actionLabel: "Test agent",
      target: "test-agent" as WorkspaceViewId,
    },
    {
      id: "step-deploy",
      title: "Deploy to Slack or Microsoft Teams",
      detail: "Go live where employees already ask IT and HR questions.",
      done: status.channelDeployed,
      actionLabel: "Deploy channels",
      target: "deploy-channels" as WorkspaceViewId,
    },
  ]

  const completedCount = steps.filter((s) => s.done).length
  const progressPct = Math.round((completedCount / steps.length) * 100)

  return (
    <div className="space-y-6">
      {/* Trial Activation Progress */}
      <section
        aria-label="Trial activation checklist"
        className="rounded-xl border border-border bg-card shadow-card"
      >
        <div className="flex flex-col gap-3 border-b border-border px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded border border-primary/25 bg-primary-subtle px-2 py-0.5 text-[11px] font-semibold text-primary">
                14-day Enterprise Trial
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-text-tertiary">
                <Clock className="size-3" />
                ~10 min to go live
              </span>
            </div>
            <h3 className="mt-1.5 text-[16px] font-semibold text-text-primary">
              Launch your first employee support agent
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-36">
              <div className="flex items-center justify-between text-[11.5px] font-medium text-text-secondary">
                <span>Setup progress</span>
                <span className="text-text-primary tabular-nums">
                  {completedCount}/{steps.length}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <ul className="divide-y divide-border">
          {steps.map((step, index) => (
            <li
              key={step.id}
              className={cn(
                "flex flex-col gap-3 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between",
                step.done ? "bg-surface/40" : "bg-card"
              )}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                    step.done
                      ? "border-status-active bg-status-active text-white"
                      : "border-border-strong bg-background text-text-secondary"
                  )}
                >
                  {step.done ? (
                    <Check className="size-3 stroke-[2.5]" />
                  ) : (
                    index + 1
                  )}
                </span>
                <div>
                  <div
                    className={cn(
                      "text-[13.5px] font-medium",
                      step.done ? "text-text-secondary" : "text-text-primary"
                    )}
                  >
                    {step.title}
                  </div>
                  <p className="text-xs text-text-tertiary">{step.detail}</p>
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                variant={step.done ? "outline" : "default"}
                onClick={() => onNavigate(step.target)}
                className={cn(
                  "h-8 shrink-0 px-3 text-xs",
                  step.done
                    ? "border-border bg-card text-text-secondary hover:bg-surface"
                    : "bg-primary text-primary-foreground hover:bg-primary-hover"
                )}
              >
                {step.done ? "Review" : step.actionLabel}
                <ArrowRight className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      </section>

      {/* One-Click Starter Templates */}
      <section aria-label="Quick-start templates" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[15px] font-semibold text-text-primary">
              Quick-start AI agent templates
            </h3>
            <p className="mt-0.5 text-xs text-text-tertiary">
              Launch a preconfigured internal support agent with built-in
              instructions and workflows.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STARTER_AGENT_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-card transition-colors hover:border-border-strong"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <AgentAvatar avatarId={tpl.avatarId} size="md" />
                    <div>
                      <h4 className="text-sm font-semibold text-text-primary">
                        {tpl.name}
                      </h4>
                      <span className="text-[11px] text-text-tertiary">
                        {tpl.setupTime}
                      </span>
                    </div>
                  </div>
                  <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[10.5px] font-medium text-text-secondary">
                    {tpl.badge}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                  {tpl.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5">
                <span className="inline-flex items-center gap-1 text-[11px] text-text-tertiary">
                  <SlidersHorizontal className="size-3" />
                  {tpl.capabilities.length} capabilities preset
                </span>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => onUseTemplate(tpl)}
                  className="h-7.5 border-border bg-background px-2.5 text-xs font-medium text-primary hover:bg-primary-subtle"
                >
                  Use template
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

"use client"

import * as React from "react"
import {
  ArrowRight,
  Check,
  ChevronRight,
  CornerDownLeft,
  LifeBuoy,
  Monitor,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  AGENT_AVATARS,
  AGENT_CAPABILITIES,
  AGENT_PURPOSES,
  STARTER_AGENT_TEMPLATES,
  type AgentAvatarId,
  type AgentPurposeId,
  type AIAgent,
  type PreviewMessage,
  type StarterAgentTemplate,
} from "@/lib/workmate-data"
import { AgentAvatar } from "./agent-avatar"

const PURPOSE_ICONS: Record<
  AgentPurposeId,
  React.ComponentType<{ className?: string }>
> = {
  "it-support": Monitor,
  "hr-assistant": Users,
  "finance-assistant": Receipt,
  "general-support": LifeBuoy,
}

export interface AgentDraftConfig {
  purposeId: AgentPurposeId
  name: string
  description: string
  avatarId: AgentAvatarId
  selectedCapabilities: string[]
}

interface CreateAgentViewProps {
  initialDraft?: AgentDraftConfig
  onCancel: () => void
  onNavigateAgents: () => void
  onSaveDraft: (agent: Omit<AIAgent, "id">, draft: AgentDraftConfig) => void
  onContinueToKnowledge: (
    agent: Omit<AIAgent, "id">,
    draft: AgentDraftConfig
  ) => void
}

export function CreateAgentView({
  initialDraft,
  onCancel,
  onNavigateAgents,
  onSaveDraft,
  onContinueToKnowledge,
}: CreateAgentViewProps) {
  const defaultPurpose = AGENT_PURPOSES[0]

  const [purposeId, setPurposeId] = React.useState<AgentPurposeId>(
    initialDraft?.purposeId ?? defaultPurpose.id
  )
  const [name, setName] = React.useState(
    initialDraft?.name ?? defaultPurpose.defaultName
  )
  const [description, setDescription] = React.useState(
    initialDraft?.description ?? defaultPurpose.defaultDescription
  )
  const [hasCustomName, setHasCustomName] = React.useState(
    Boolean(initialDraft && initialDraft.name !== defaultPurpose.defaultName)
  )
  const [hasCustomDescription, setHasCustomDescription] = React.useState(
    Boolean(
      initialDraft &&
      initialDraft.description !== defaultPurpose.defaultDescription
    )
  )
  const [avatarId, setAvatarId] = React.useState<AgentAvatarId>(
    initialDraft?.avatarId ?? defaultPurpose.defaultAvatarId
  )
  const [selectedCapabilities, setSelectedCapabilities] = React.useState<
    string[]
  >(
    initialDraft?.selectedCapabilities ??
      AGENT_CAPABILITIES.filter((c) => c.defaultEnabled).map((c) => c.id)
  )

  const [customPreviewMessages, setCustomPreviewMessages] = React.useState<
    PreviewMessage[]
  >([])
  const [previewDraftInput, setPreviewDraftInput] = React.useState("")

  const currentPurpose =
    AGENT_PURPOSES.find((p) => p.id === purposeId) ?? defaultPurpose

  function handleSelectPurpose(nextId: AgentPurposeId) {
    const nextPurpose = AGENT_PURPOSES.find((p) => p.id === nextId)
    if (!nextPurpose) return

    setPurposeId(nextId)
    setAvatarId(nextPurpose.defaultAvatarId)
    setCustomPreviewMessages([])

    if (!hasCustomName) {
      setName(nextPurpose.defaultName)
    }
    if (!hasCustomDescription) {
      setDescription(nextPurpose.defaultDescription)
    }
  }

  function handleApplyTemplate(tpl: StarterAgentTemplate) {
    setPurposeId(tpl.purposeId)
    setName(tpl.name)
    setDescription(tpl.description)
    setAvatarId(tpl.avatarId)
    setSelectedCapabilities(tpl.capabilities)
    setHasCustomName(true)
    setHasCustomDescription(true)
    setCustomPreviewMessages([])
  }

  function handleToggleCapability(capId: string) {
    setSelectedCapabilities((prev) =>
      prev.includes(capId)
        ? prev.filter((id) => id !== capId)
        : [...prev, capId]
    )
  }

  function buildDraftState(): {
    agent: Omit<AIAgent, "id">
    draft: AgentDraftConfig
  } {
    const selectedCapLabels = AGENT_CAPABILITIES.filter((c) =>
      selectedCapabilities.includes(c.id)
    ).map((c) => c.label)

    const resolvedName = name.trim() || currentPurpose.defaultName
    const resolvedDescription =
      description.trim() || currentPurpose.defaultDescription

    return {
      draft: {
        purposeId,
        name: resolvedName,
        description: resolvedDescription,
        avatarId,
        selectedCapabilities,
      },
      agent: {
        name: resolvedName,
        status: "Draft",
        conversations: 0,
        lastActivity: "Just now",
        domain: currentPurpose.domain,
        description: resolvedDescription,
        resolutionRate: 0,
        avgResponseSeconds: 0,
        knowledgeSources: currentPurpose.recommendedSources,
        workflows: selectedCapabilities.includes("cap-software-access")
          ? ["Automated Access Provisioning"]
          : ["Standard Support Triage"],
        featuredOnOverview: true,
        avatarId,
        capabilities: selectedCapLabels,
      },
    }
  }

  function handleSendPreviewMessage(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = previewDraftInput.trim()
    if (!trimmed) return

    const canAutomate = selectedCapabilities.includes("cap-software-access")
    const canEscalate = selectedCapabilities.includes("cap-escalate")

    const simulatedReply = canAutomate
      ? `Got it—I'll verify your eligibility for "${trimmed}" and kick off the automated request right away.`
      : canEscalate
        ? `I've captured your request ("${trimmed}") and can route it to our ${currentPurpose.title} team for review.`
        : `Thanks for asking! Here is what I found in our ${currentPurpose.domain} documentation regarding "${trimmed}".`

    setCustomPreviewMessages((prev) => [
      ...prev,
      { role: "employee", text: trimmed },
      { role: "agent", text: simulatedReply },
    ])
    setPreviewDraftInput("")
  }

  const displayedMessages = [
    ...currentPurpose.previewMessages,
    ...customPreviewMessages,
  ]

  const automateAccessEnabled = selectedCapabilities.includes(
    "cap-software-access"
  )
  const escalateEnabled = selectedCapabilities.includes("cap-escalate")

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-text-tertiary"
          >
            <button
              type="button"
              onClick={onNavigateAgents}
              className="transition-colors hover:text-text-primary"
            >
              AI Agents
            </button>
            <ChevronRight className="size-3.5 text-text-tertiary" />
            <span className="text-text-primary">Create Agent</span>
          </nav>

          <h2 className="mt-2.5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-text-primary">
            Create your AI agent
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Set up an AI assistant to help your employees get things done.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const { agent, draft } = buildDraftState()
              onSaveDraft(agent, draft)
            }}
            className="h-9 border-border bg-card px-3.5 text-[13.5px] font-medium text-text-primary hover:bg-surface"
          >
            Save as draft
          </Button>
        </div>
      </header>

      {/* 2. Two-column Agent Setup Form + 3. Right-side Live Preview */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Section — Configuration Form */}
        <div className="space-y-6 lg:col-span-7">
          {/* Quick-Start Template Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-3">
            <span className="text-xs font-medium text-text-secondary">
              Quick-start templates:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {STARTER_AGENT_TEMPLATES.map((tpl) => {
                const isMatched =
                  purposeId === tpl.purposeId && name === tpl.name
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                      isMatched
                        ? "border-primary bg-primary-subtle text-primary"
                        : "border-border bg-card text-text-secondary hover:border-border-strong hover:text-text-primary"
                    )}
                  >
                    {tpl.name}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Basic Information */}
          <section
            aria-labelledby="basic-info-heading"
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="border-b border-border pb-4">
              <h3
                id="basic-info-heading"
                className="text-[15px] font-semibold text-text-primary"
              >
                Basic information
              </h3>
              <p className="mt-0.5 text-xs text-text-tertiary">
                Name, describe, and choose an icon so employees recognize this
                assistant.
              </p>
            </div>

            <div className="mt-5 space-y-5">
              <div className="space-y-1.5">
                <Label
                  htmlFor="create-agent-name"
                  className="text-[13px] font-medium text-text-primary"
                >
                  Agent name
                </Label>
                <Input
                  id="create-agent-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setHasCustomName(true)
                  }}
                  placeholder="IT Support Assistant"
                  className="h-9.5 border-border bg-background text-sm text-text-primary focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="create-agent-description"
                  className="text-[13px] font-medium text-text-primary"
                >
                  Description
                </Label>
                <Textarea
                  id="create-agent-description"
                  rows={3}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value)
                    setHasCustomDescription(true)
                  }}
                  placeholder="Helps employees with IT-related questions and requests."
                  className="min-h-20 resize-none border-border bg-background text-sm leading-relaxed text-text-primary focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[13px] font-medium text-text-primary">
                    Agent avatar
                  </Label>
                  <span className="text-xs text-text-tertiary">
                    {AGENT_AVATARS.find((item) => item.id === avatarId)?.label}
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Agent avatar selector"
                  className="flex flex-wrap items-center gap-2.5"
                >
                  {AGENT_AVATARS.map((preset) => {
                    const isSelected = avatarId === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={preset.label}
                        onClick={() => setAvatarId(preset.id)}
                        className={cn(
                          "relative flex size-12 items-center justify-center rounded-lg border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isSelected
                            ? "border-primary bg-primary-subtle/50 ring-2 ring-primary/20"
                            : "border-border bg-background hover:border-border-strong hover:bg-surface"
                        )}
                      >
                        <AgentAvatar avatarId={preset.id} size="md" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Choose Agent Purpose */}
          <section
            aria-labelledby="purpose-heading"
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="border-b border-border pb-4">
              <h3
                id="purpose-heading"
                className="text-[15px] font-semibold text-text-primary"
              >
                Choose agent purpose
              </h3>
              <p className="mt-0.5 text-xs text-text-tertiary">
                Select the primary support area this AI assistant will handle.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-labelledby="purpose-heading"
              className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {AGENT_PURPOSES.map((purpose) => {
                const Icon = PURPOSE_ICONS[purpose.id]
                const isSelected = purposeId === purpose.id

                return (
                  <button
                    key={purpose.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectPurpose(purpose.id)}
                    className={cn(
                      "flex flex-col justify-between rounded-lg border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary-subtle/45 ring-1 ring-primary"
                        : "border-border bg-card hover:border-border-strong hover:bg-surface/60"
                    )}
                  >
                    <div className="flex w-full items-start justify-between gap-3">
                      <div
                        className={cn(
                          "flex size-8 items-center justify-center rounded-md border",
                          isSelected
                            ? "border-primary/20 bg-card text-primary"
                            : "border-border bg-surface text-text-secondary"
                        )}
                      >
                        <Icon className="size-4 stroke-[1.75]" />
                      </div>

                      <span
                        className={cn(
                          "flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border-strong bg-background"
                        )}
                      >
                        {isSelected && (
                          <Check className="size-3 stroke-[2.5]" />
                        )}
                      </span>
                    </div>

                    <div className="mt-3">
                      <div className="text-[13.5px] font-semibold text-text-primary">
                        {purpose.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                        {purpose.subtitle}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Agent Capabilities */}
          <section
            aria-labelledby="capabilities-heading"
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3
                  id="capabilities-heading"
                  className="text-[15px] font-semibold text-text-primary"
                >
                  Agent capabilities
                </h3>
                <p className="mt-0.5 text-xs text-text-tertiary">
                  Select the tasks this assistant is authorized to perform for
                  employees.
                </p>
              </div>
              <span className="text-xs text-text-tertiary tabular-nums">
                {selectedCapabilities.length}/{AGENT_CAPABILITIES.length}{" "}
                selected
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {AGENT_CAPABILITIES.map((capability) => {
                const isChecked = selectedCapabilities.includes(capability.id)

                return (
                  <button
                    key={capability.id}
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={() => handleToggleCapability(capability.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isChecked
                        ? "border-primary/40 bg-primary-subtle/35"
                        : "border-border bg-card hover:border-border-strong hover:bg-surface/50"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                        isChecked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border-strong bg-background"
                      )}
                    >
                      {isChecked && <Check className="size-3 stroke-[2.5]" />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-medium text-text-primary">
                        {capability.label}
                      </div>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {capability.helper}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        {/* Right Section — Live Preview */}
        <aside
          aria-label="Live preview"
          className="lg:sticky lg:top-22 lg:col-span-5"
        >
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
            {/* Preview Window Bar */}
            <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-status-active" />
                <span className="text-xs font-semibold text-text-primary">
                  Live preview
                </span>
                <span className="text-xs text-text-tertiary">
                  · Employee view
                </span>
              </div>

              {customPreviewMessages.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setCustomPreviewMessages([])}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-text-secondary hover:text-text-primary"
                >
                  <RotateCcw className="size-3" />
                  Reset
                </button>
              ) : (
                <span className="rounded border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                  {currentPurpose.title}
                </span>
              )}
            </div>

            {/* Assistant Identity Strip */}
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <AgentAvatar avatarId={avatarId} size="md" />
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold text-text-primary">
                    {name.trim() || currentPurpose.defaultName}
                  </div>
                  <p className="truncate text-xs text-text-tertiary">
                    {description.trim() || currentPurpose.defaultDescription}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] text-text-secondary tabular-nums">
                {selectedCapabilities.length} active
              </span>
            </div>

            {/* Chat Thread */}
            <div className="space-y-4 bg-background px-5 py-5">
              {displayedMessages.map((msg, idx) =>
                msg.role === "employee" ? (
                  <div key={idx} className="flex flex-col items-end">
                    <span className="mb-1 text-[11px] font-medium text-text-tertiary">
                      Employee
                    </span>
                    <div className="max-w-[82%] rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[13px] leading-relaxed text-text-primary">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={idx} className="flex flex-col items-start">
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-text-secondary">
                      <AgentAvatar avatarId={avatarId} size="sm" />
                      <span>AI Agent</span>
                    </div>
                    <div className="max-w-[88%] rounded-lg border border-primary/20 bg-primary-subtle/40 px-3.5 py-2.5 text-[13px] leading-relaxed text-text-primary">
                      {msg.text}
                    </div>
                  </div>
                )
              )}

              {/* Contextual Capability Status Indicator */}
              <div className="rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs text-text-secondary">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium text-text-primary">
                    <ShieldCheck className="size-3.5 text-primary" />
                    {automateAccessEnabled
                      ? currentPurpose.actionNote
                      : "Manual policy guidance mode"}
                  </span>
                  <span className="text-[11px] text-text-tertiary">
                    {escalateEnabled ? "Escalation ready" : "Self-service"}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Test Input */}
            <form
              onSubmit={handleSendPreviewMessage}
              className="border-t border-border bg-surface/60 px-4 py-3"
            >
              <div className="relative flex items-center">
                <Input
                  value={previewDraftInput}
                  onChange={(e) => setPreviewDraftInput(e.target.value)}
                  placeholder="Test a message as an employee..."
                  aria-label="Test message in live preview"
                  className="h-9 border-border bg-background pr-16 text-xs text-text-primary placeholder:text-text-tertiary focus-visible:border-primary"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 inline-flex h-6 items-center gap-1 rounded border border-border bg-surface px-2 text-[11px] font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
                >
                  Send
                  <CornerDownLeft className="size-2.5" />
                </button>
              </div>
            </form>
          </div>
        </aside>
      </div>

      {/* 4. Bottom Navigation */}
      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="h-9 border-border bg-card px-4 text-[13.5px] font-medium text-text-secondary hover:bg-surface hover:text-text-primary"
        >
          Cancel
        </Button>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const { agent, draft } = buildDraftState()
              onSaveDraft(agent, draft)
            }}
            className="h-9 border-border bg-card px-4 text-[13.5px] font-medium text-text-primary hover:bg-surface"
          >
            Save as draft
          </Button>
          <Button
            type="button"
            onClick={() => {
              const { agent, draft } = buildDraftState()
              onContinueToKnowledge(agent, draft)
            }}
            className="h-9 bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Continue to Knowledge Sources
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </footer>
    </div>
  )
}

"use client"

import * as React from "react"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CornerDownLeft,
  Info,
  Lock,
  Plus,
  RotateCcw,
  ShieldAlert,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  AGENT_TONES,
  BEHAVIOUR_RULES,
  SUGGESTED_INSTRUCTION_PROMPTS,
  type AgentInstructionsConfig,
  type AgentToneId,
  type PreviewMessage,
} from "@/lib/workmate-data"
import { AgentAvatar } from "./agent-avatar"

interface AgentInstructionsViewProps {
  agentName: string
  onAgentNameChange: (name: string) => void
  agentAvatarId: string
  agentStatus?: "Draft" | "Active"
  knowledgeSourceCount: number
  sourceNames: string[]
  config: AgentInstructionsConfig
  onConfigChange: React.Dispatch<React.SetStateAction<AgentInstructionsConfig>>
  onBackToKnowledge: () => void
  onNavigateCreateAgent: () => void
  onNavigateAgents: () => void
  onSaveDraft: () => void
  onContinueToTest: () => void
}

const MAX_INSTRUCTIONS_LENGTH = 2000

export function AgentInstructionsView({
  agentName,
  onAgentNameChange,
  agentAvatarId,
  agentStatus = "Draft",
  knowledgeSourceCount,
  sourceNames,
  config,
  onConfigChange,
  onBackToKnowledge,
  onNavigateCreateAgent,
  onNavigateAgents,
  onSaveDraft,
  onContinueToTest,
}: AgentInstructionsViewProps) {
  const [showAddInstruction, setShowAddInstruction] = React.useState(false)
  const [customInstructionInput, setCustomInstructionInput] = React.useState("")
  const [newAllowedTopic, setNewAllowedTopic] = React.useState("")
  const [newHumanTopic, setNewHumanTopic] = React.useState("")
  const [customPreviewMessages, setCustomPreviewMessages] = React.useState<
    PreviewMessage[]
  >([])
  const [previewInput, setPreviewInput] = React.useState("")

  const currentTone =
    AGENT_TONES.find((t) => t.id === config.tone) ?? AGENT_TONES[0]
  const followUpEnabled = config.rules["rule-follow-up"] ?? true
  const approvedOnlyEnabled = config.rules["rule-approved-sources"] ?? true
  const escalateEnabled = config.rules["rule-escalate"] ?? true
  const confirmActionsEnabled = config.rules["rule-confirm-actions"] ?? false

  const enabledRulesCount = BEHAVIOUR_RULES.filter(
    (r) => config.rules[r.id]
  ).length

  const citesDocuments =
    config.instructions.toLowerCase().includes("cite") ||
    config.instructions.toLowerCase().includes("document") ||
    config.instructions.toLowerCase().includes("reference")

  const baseAgentReply = React.useMemo(() => {
    let reply = followUpEnabled
      ? currentTone.sampleFollowUp
      : currentTone.sampleDirect

    if (
      config.instructions.toLowerCase().includes("numbered") &&
      !followUpEnabled
    ) {
      reply =
        "1. Close unused browser tabs and high-CPU apps.\n2. Verify at least 15% free storage.\n3. Restart your laptop and check for OS updates."
    }

    return reply
  }, [currentTone, followUpEnabled, config.instructions])

  function handleSelectTone(toneId: AgentToneId) {
    onConfigChange((prev) => ({ ...prev, tone: toneId }))
  }

  function handleToggleRule(ruleId: string, checked: boolean) {
    onConfigChange((prev) => ({
      ...prev,
      rules: { ...prev.rules, [ruleId]: checked },
    }))
  }

  function handleAppendInstruction(snippet: string) {
    const clean = snippet.trim()
    if (!clean) return

    onConfigChange((prev) => {
      if (prev.instructions.includes(clean)) {
        return prev
      }
      const separator = prev.instructions.trim().endsWith(".") ? " " : ". "
      const next = (prev.instructions.trim() + separator + clean).slice(
        0,
        MAX_INSTRUCTIONS_LENGTH
      )
      return { ...prev, instructions: next }
    })
  }

  function handleAddCustomInstruction(e: React.FormEvent) {
    e.preventDefault()
    if (!customInstructionInput.trim()) return
    handleAppendInstruction(customInstructionInput)
    setCustomInstructionInput("")
    setShowAddInstruction(false)
  }

  function handleAddTopic(
    kind: "allowedTopics" | "humanTopics",
    value: string
  ) {
    const trimmed = value.trim()
    if (!trimmed) return
    onConfigChange((prev) => {
      if (prev[kind].includes(trimmed)) return prev
      return { ...prev, [kind]: [...prev[kind], trimmed] }
    })
    if (kind === "allowedTopics") setNewAllowedTopic("")
    else setNewHumanTopic("")
  }

  function handleRemoveTopic(
    kind: "allowedTopics" | "humanTopics",
    topic: string
  ) {
    onConfigChange((prev) => ({
      ...prev,
      [kind]: prev[kind].filter((item) => item !== topic),
    }))
  }

  function handleSendPreviewMessage(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = previewInput.trim()
    if (!trimmed) return

    const lower = trimmed.toLowerCase()
    const matchesHumanTopic = config.humanTopics.some((t) =>
      lower.includes(t.split(" ")[0].toLowerCase())
    )
    const isRestrictedAction =
      lower.includes("payroll") ||
      lower.includes("salary") ||
      lower.includes("admin role")

    let simulatedReply = ""

    if (isRestrictedAction) {
      simulatedReply =
        "I don't have permission to access or modify payroll or admin roles. Please submit an authorized request through your department lead."
    } else if (
      (matchesHumanTopic ||
        lower.includes("lost") ||
        lower.includes("stolen")) &&
      escalateEnabled
    ) {
      simulatedReply =
        "This requires immediate human IT & Security assistance. I'm creating a priority escalation ticket for our on-call specialist now."
    } else if (lower.includes("mac") || lower.includes("windows")) {
      const osName = lower.includes("mac") ? "macOS" : "Windows"
      simulatedReply =
        config.tone === "concise"
          ? `Got it (${osName}). Check high-CPU apps, clear 15% free disk space, and reboot.`
          : config.tone === "empathetic"
            ? `Thanks for letting me know you're on ${osName}. Let's check Activity Monitor/Task Manager for heavy processes first, and if it's still slow I can open an IT ticket for you.`
            : `Thanks for confirming ${osName}. Let's start by checking background CPU usage and pending OS updates based on our ${sourceNames[0] ?? "IT Policies"}.`
    } else if (confirmActionsEnabled) {
      simulatedReply = `I can help with "${trimmed}". Before I initiate any system request or ticket, please confirm you'd like me to proceed.`
    } else {
      simulatedReply =
        config.tone === "concise"
          ? `Checked ${sourceNames[0] ?? "IT Policies"} for "${trimmed}". Ready to assist.`
          : `I reviewed our ${sourceNames[0] ?? "approved IT knowledge sources"} for "${trimmed}". Could you share any error message or device details so I can guide you accurately?`
    }

    setCustomPreviewMessages((prev) => [
      ...prev,
      { role: "employee", text: trimmed },
      { role: "agent", text: simulatedReply },
    ])
    setPreviewInput("")
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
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
            <span className="text-text-primary">Instructions</span>
          </nav>

          <h2 className="mt-2.5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-text-primary">
            Configure agent instructions
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Define how your AI agent communicates and handles employee requests.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start">
          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs">
            <span className="text-text-tertiary">Status:</span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 font-medium",
                agentStatus === "Active"
                  ? "text-status-active"
                  : "text-status-draft"
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  agentStatus === "Active"
                    ? "bg-status-active"
                    : "bg-status-draft"
                )}
              />
              {agentStatus}
            </span>
          </div>
        </div>
      </header>

      {/* 2. Main Configuration Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column — Agent Configuration */}
        <div className="space-y-6 lg:col-span-7">
          {/* Section A: Agent Identity */}
          <section
            aria-labelledby="identity-heading"
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="border-b border-border pb-4">
              <h3
                id="identity-heading"
                className="text-[15px] font-semibold text-text-primary"
              >
                Agent identity
              </h3>
              <p className="mt-0.5 text-xs text-text-tertiary">
                Set the assistant&apos;s display name, specialist role, and
                communication tone.
              </p>
            </div>

            <div className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="instructions-agent-name"
                    className="text-[13px] font-medium text-text-primary"
                  >
                    Agent name
                  </Label>
                  <Input
                    id="instructions-agent-name"
                    value={agentName}
                    onChange={(e) => onAgentNameChange(e.target.value)}
                    placeholder="IT Support Assistant"
                    className="h-9.5 border-border bg-background text-sm text-text-primary focus-visible:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="instructions-agent-role"
                    className="text-[13px] font-medium text-text-primary"
                  >
                    Role
                  </Label>
                  <Input
                    id="instructions-agent-role"
                    value={config.role}
                    onChange={(e) =>
                      onConfigChange((prev) => ({
                        ...prev,
                        role: e.target.value,
                      }))
                    }
                    placeholder="Internal IT support specialist"
                    className="h-9.5 border-border bg-background text-sm text-text-primary focus-visible:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[13px] font-medium text-text-primary">
                  Tone
                </Label>
                <div
                  role="radiogroup"
                  aria-label="Tone selector"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  {AGENT_TONES.map((toneOption) => {
                    const isSelected = config.tone === toneOption.id
                    return (
                      <button
                        key={toneOption.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectTone(toneOption.id)}
                        className={cn(
                          "flex items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isSelected
                            ? "border-primary bg-primary-subtle/45 ring-1 ring-primary"
                            : "border-border bg-card hover:border-border-strong hover:bg-surface/60"
                        )}
                      >
                        <div>
                          <div className="text-[13px] font-semibold text-text-primary">
                            {toneOption.label}
                          </div>
                          <p className="mt-0.5 text-xs text-text-secondary">
                            {toneOption.description}
                          </p>
                        </div>

                        <span
                          className={cn(
                            "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border-strong bg-background"
                          )}
                        >
                          {isSelected && (
                            <Check className="size-2.5 stroke-[2.5]" />
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Section B: Instructions */}
          <section
            aria-labelledby="instructions-editor-heading"
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3
                  id="instructions-editor-heading"
                  className="text-[15px] font-semibold text-text-primary"
                >
                  Instructions
                </h3>
                <p className="mt-0.5 text-xs text-text-tertiary">
                  Write plain-English guidance explaining how the assistant
                  should help employees.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddInstruction((prev) => !prev)}
                className="h-8 self-start border-border bg-background px-3 text-xs font-medium text-text-primary hover:bg-surface"
              >
                <Plus className="size-3.5 text-text-tertiary" />
                Add instructions
              </Button>
            </div>

            <div className="mt-4 space-y-4">
              {showAddInstruction && (
                <form
                  onSubmit={handleAddCustomInstruction}
                  className="flex items-center gap-2 rounded-md border border-border bg-surface p-2.5"
                >
                  <Input
                    value={customInstructionInput}
                    onChange={(e) => setCustomInstructionInput(e.target.value)}
                    placeholder="e.g. Always verify manager approval before granting Adobe licenses."
                    className="h-8 flex-1 border-border bg-background text-xs"
                  />
                  <Button
                    type="submit"
                    size="xs"
                    className="h-8 bg-primary px-3 text-xs text-primary-foreground hover:bg-primary-hover"
                  >
                    Insert
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => setShowAddInstruction(false)}
                    className="h-8 px-2 text-xs text-text-tertiary"
                  >
                    Cancel
                  </Button>
                </form>
              )}

              <div>
                <Textarea
                  aria-label="Agent instructions editor"
                  rows={5}
                  maxLength={MAX_INSTRUCTIONS_LENGTH}
                  value={config.instructions}
                  onChange={(e) =>
                    onConfigChange((prev) => ({
                      ...prev,
                      instructions: e.target.value,
                    }))
                  }
                  className="min-h-32 resize-y border-border bg-background p-3.5 text-[13.5px] leading-relaxed text-text-primary focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
                />
                <div className="mt-2 flex items-center justify-between text-[11.5px] text-text-tertiary">
                  <span>
                    Instructions guide tone and workflow steps without
                    overriding security guardrails.
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {config.instructions.length.toLocaleString()} /{" "}
                    {MAX_INSTRUCTIONS_LENGTH.toLocaleString()} characters
                  </span>
                </div>
              </div>

              {/* Suggested Prompts */}
              <div className="space-y-2 border-t border-border pt-4">
                <div className="text-xs font-medium text-text-secondary">
                  Suggested prompts
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_INSTRUCTION_PROMPTS.map((prompt) => {
                    const isAdded = config.instructions.includes(prompt.snippet)
                    return (
                      <button
                        key={prompt.id}
                        type="button"
                        onClick={() => handleAppendInstruction(prompt.snippet)}
                        disabled={isAdded}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
                          isAdded
                            ? "border-primary/30 bg-primary-subtle/40 text-primary"
                            : "border-border bg-surface text-text-secondary hover:border-border-strong hover:bg-surface-hover hover:text-text-primary"
                        )}
                      >
                        {isAdded ? (
                          <Check className="size-3" />
                        ) : (
                          <Plus className="size-3 text-text-tertiary" />
                        )}
                        {prompt.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Section C: Behaviour Rules */}
          <section
            aria-labelledby="behaviour-rules-heading"
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3
                  id="behaviour-rules-heading"
                  className="text-[15px] font-semibold text-text-primary"
                >
                  Behaviour rules
                </h3>
                <p className="mt-0.5 text-xs text-text-tertiary">
                  Control how the assistant verifies information, asks
                  follow-ups, and escalates issues.
                </p>
              </div>
              <span className="text-xs text-text-tertiary tabular-nums">
                {enabledRulesCount}/{BEHAVIOUR_RULES.length} enabled
              </span>
            </div>

            <div className="mt-4 divide-y divide-border">
              {BEHAVIOUR_RULES.map((rule) => {
                const enabled = Boolean(config.rules[rule.id])
                return (
                  <div
                    key={rule.id}
                    className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="space-y-0.5">
                      <label
                        htmlFor={rule.id}
                        className="cursor-pointer text-[13.5px] font-medium text-text-primary"
                      >
                        {rule.label}
                      </label>
                      <p className="text-xs leading-relaxed text-text-secondary">
                        {rule.explanation}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5 pt-0.5">
                      <span
                        className={cn(
                          "text-[11px] font-medium",
                          enabled ? "text-status-active" : "text-text-tertiary"
                        )}
                      >
                        {enabled ? "Enabled" : "Disabled"}
                      </span>
                      <Switch
                        id={rule.id}
                        checked={enabled}
                        onCheckedChange={(checked) =>
                          handleToggleRule(rule.id, checked)
                        }
                        className="data-unchecked:bg-border-strong"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Section D: Agent Boundaries */}
          <section
            aria-labelledby="boundaries-heading"
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="border-b border-border pb-4">
              <h3
                id="boundaries-heading"
                className="text-[15px] font-semibold text-text-primary"
              >
                Agent boundaries
              </h3>
              <p className="mt-0.5 text-xs text-text-tertiary">
                Separate conversational scope from system-enforced security
                permissions.
              </p>
            </div>

            <div className="mt-5 space-y-6">
              {/* Topics the agent can handle */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label className="text-[13px] font-medium text-text-primary">
                    Topics the agent can handle
                  </Label>
                  <span className="text-[11px] text-text-tertiary">
                    AI guidance scope
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {config.allowedTopics.map((topic) => (
                    <span
                      key={topic}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-primary"
                    >
                      {topic}
                      <button
                        type="button"
                        aria-label={`Remove ${topic}`}
                        onClick={() =>
                          handleRemoveTopic("allowedTopics", topic)
                        }
                        className="text-text-tertiary hover:text-text-primary"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleAddTopic("allowedTopics", newAllowedTopic)
                  }}
                  className="flex max-w-sm items-center gap-2"
                >
                  <Input
                    value={newAllowedTopic}
                    onChange={(e) => setNewAllowedTopic(e.target.value)}
                    placeholder="Add supported topic..."
                    className="h-8 border-border bg-background text-xs"
                  />
                  <Button
                    type="submit"
                    size="xs"
                    variant="outline"
                    className="h-8 border-border bg-card px-2.5 text-xs"
                  >
                    Add
                  </Button>
                </form>
              </div>

              {/* Topics that require human assistance */}
              <div className="space-y-2.5 border-t border-border pt-5">
                <div className="flex items-center justify-between">
                  <Label className="text-[13px] font-medium text-text-primary">
                    Topics that require human assistance
                  </Label>
                  <span className="text-[11px] text-text-tertiary">
                    Auto-escalate to IT staff
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {config.humanTopics.map((topic) => (
                    <span
                      key={topic}
                      className="inline-flex items-center gap-1.5 rounded-md border border-status-draft-border bg-status-draft-bg px-2.5 py-1 text-xs font-medium text-text-primary"
                    >
                      <ShieldAlert className="size-3 text-text-tertiary" />
                      {topic}
                      <button
                        type="button"
                        aria-label={`Remove ${topic}`}
                        onClick={() => handleRemoveTopic("humanTopics", topic)}
                        className="text-text-tertiary hover:text-text-primary"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleAddTopic("humanTopics", newHumanTopic)
                  }}
                  className="flex max-w-sm items-center gap-2"
                >
                  <Input
                    value={newHumanTopic}
                    onChange={(e) => setNewHumanTopic(e.target.value)}
                    placeholder="Add escalation topic..."
                    className="h-8 border-border bg-background text-xs"
                  />
                  <Button
                    type="submit"
                    size="xs"
                    variant="outline"
                    className="h-8 border-border bg-card px-2.5 text-xs"
                  >
                    Add
                  </Button>
                </form>
              </div>

              {/* Restricted actions and permissions (Distinct from AI instructions) */}
              <div className="space-y-3 border-t border-border pt-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="size-3.5 text-text-primary" />
                    <span className="text-[13px] font-medium text-text-primary">
                      Restricted actions and permissions
                    </span>
                  </div>
                  <span className="rounded border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                    Security guardrail
                  </span>
                </div>

                <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs text-text-secondary">
                  <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>
                    <strong className="font-medium text-text-primary">
                      Security permissions vs. AI instructions:
                    </strong>{" "}
                    Instructions shape how the assistant communicates, while
                    restricted permissions below are enforced at the platform
                    level and cannot be bypassed by prompts.
                  </span>
                </div>

                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {config.restrictedActions.map((restriction) => (
                    <li
                      key={restriction}
                      className="flex items-start gap-2 rounded-md border border-border bg-surface/50 px-3 py-2 text-xs text-text-secondary"
                    >
                      <Lock className="mt-0.5 size-3 shrink-0 text-text-tertiary" />
                      <span>{restriction}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* 3. Right Column — Live Preview */}
        <aside
          aria-label="Live preview"
          className="lg:sticky lg:top-22 lg:col-span-5"
        >
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
            {/* Top Indicator Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-5 py-3 text-xs">
              <div className="flex items-center gap-2 text-text-secondary">
                <BookOpen className="size-3.5 text-primary" />
                <span className="font-medium text-text-primary">
                  Using {knowledgeSourceCount} knowledge sources.
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                  <span className="size-1.5 rounded-full bg-status-active" />
                  Preview mode.
                </span>
                {customPreviewMessages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCustomPreviewMessages([])}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-text-secondary hover:text-text-primary"
                  >
                    <RotateCcw className="size-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Assistant Header */}
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <AgentAvatar avatarId={agentAvatarId} size="md" />
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold text-text-primary">
                    {agentName || "IT Support Assistant"}.
                  </div>
                  <p className="truncate text-xs text-text-tertiary">
                    {config.role || "Internal IT support specialist"}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full border border-primary/25 bg-primary-subtle px-2.5 py-0.5 text-[11px] font-medium text-primary">
                {currentTone.label}
              </span>
            </div>

            {/* Chat Preview Thread */}
            <div className="space-y-4 bg-background px-5 py-5">
              {/* Primary Dynamic Scenario */}
              <div className="flex flex-col items-end">
                <span className="mb-1 text-[11px] font-medium text-text-tertiary">
                  Employee
                </span>
                <div className="max-w-[85%] rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[13px] leading-relaxed text-text-primary">
                  My laptop is running very slowly. Can you help?
                </div>
              </div>

              <div className="flex flex-col items-start">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-text-secondary">
                  <AgentAvatar avatarId={agentAvatarId} size="sm" />
                  <span>AI Agent</span>
                </div>
                <div className="max-w-[90%] rounded-lg border border-primary/20 bg-primary-subtle/40 px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line text-text-primary">
                  {baseAgentReply}
                </div>
                {citesDocuments && approvedOnlyEnabled && (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded border border-border bg-surface px-2 py-0.5 text-[11px] text-text-secondary">
                    <BookOpen className="size-3 text-text-tertiary" />
                    Source: {sourceNames[0] ?? "IT Policies"}
                  </span>
                )}
              </div>

              {/* Custom Interactive Replies */}
              {customPreviewMessages.map((msg, idx) =>
                msg.role === "employee" ? (
                  <div key={idx} className="flex flex-col items-end">
                    <span className="mb-1 text-[11px] font-medium text-text-tertiary">
                      Employee
                    </span>
                    <div className="max-w-[85%] rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[13px] leading-relaxed text-text-primary">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={idx} className="flex flex-col items-start">
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-text-secondary">
                      <AgentAvatar avatarId={agentAvatarId} size="sm" />
                      <span>AI Agent</span>
                    </div>
                    <div className="max-w-[90%] rounded-lg border border-primary/20 bg-primary-subtle/40 px-3.5 py-2.5 text-[13px] leading-relaxed text-text-primary">
                      {msg.text}
                    </div>
                  </div>
                )
              )}

              {/* Active Policy Behaviour Summary */}
              <div className="rounded-md border border-border bg-surface px-3.5 py-2.5 text-[11.5px] text-text-secondary">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    Mode:{" "}
                    <strong className="font-medium text-text-primary">
                      {approvedOnlyEnabled
                        ? "Approved sources only"
                        : "General fallback enabled"}
                    </strong>
                  </span>
                  <span className="text-[11px] text-text-tertiary tabular-nums">
                    {enabledRulesCount} rules active
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Preview Composer */}
            <form
              onSubmit={handleSendPreviewMessage}
              className="border-t border-border bg-surface/60 px-4 py-3"
            >
              <div className="relative flex items-center">
                <Input
                  value={previewInput}
                  onChange={(e) => setPreviewInput(e.target.value)}
                  placeholder='Try "macOS" or "I lost my laptop"...'
                  aria-label="Test agent instructions in live preview"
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
          onClick={onBackToKnowledge}
          className="h-9 border-border bg-card px-4 text-[13.5px] font-medium text-text-secondary hover:bg-surface hover:text-text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back to Knowledge Sources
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
            onClick={onContinueToTest}
            className="h-9 bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Continue to Test Agent
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </footer>
    </div>
  )
}

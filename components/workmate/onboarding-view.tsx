"use client"

import * as React from "react"
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  FileUp,
  GitBranch,
  LayoutDashboard,
  Loader2,
  MessageSquare,
  Pencil,
  Send,
  ShieldCheck,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { KnowledgeIntegrationId } from "@/lib/workmate-data"

import { AgentAvatar } from "./agent-avatar"
import { BrandLogo } from "./brand-logo"
import { IntegrationLogo } from "./integration-logo"

/* ------------------------------------------------------------------ */
/* Setup content                                                       */
/* ------------------------------------------------------------------ */

export interface OnboardingTemplate {
  id: string
  name: string
  domain: string
  avatarId: string
  description: string
  handles: string[]
  suggestedKnowledge: string
  defaultChannel: { slack: string; teams: string }
  sampleQuestion: string
  sampleAnswer: string
  sampleSource: string
}

const TEMPLATES: OnboardingTemplate[] = [
  {
    id: "it",
    name: "IT Support Assistant",
    domain: "IT & Security",
    avatarId: "shield-blue",
    description: "Answers IT questions and handles access requests.",
    handles: ["Software access", "Password resets", "Laptop issues"],
    suggestedKnowledge: "IT policies, software catalogue and VPN guides",
    defaultChannel: { slack: "#it-help", teams: "IT Support" },
    sampleQuestion: "I need access to Figma for Project Alpha",
    sampleAnswer:
      "I can help with that. Figma needs your manager's approval under the Software Access policy. I've sent the request to Jordan Lee and will message you here as soon as it's approved.",
    sampleSource: "Software Access Policy · page 2",
  },
  {
    id: "hr",
    name: "HR Assistant",
    domain: "People & HR",
    avatarId: "sparkles-teal",
    description:
      "Answers policy questions about leave, benefits and onboarding.",
    handles: ["Leave policy", "Benefits", "New-hire questions"],
    suggestedKnowledge: "Employee handbook, leave and benefits policies",
    defaultChannel: { slack: "#ask-hr", teams: "HR Support" },
    sampleQuestion: "How many days of annual leave do I have left?",
    sampleAnswer:
      "You have 14 days of annual leave remaining for 2026. Unused days up to 5 roll over into next year. Want me to start a leave request?",
    sampleSource: "Employee Handbook · Leave & Time Off",
  },
  {
    id: "finance",
    name: "Finance Assistant",
    domain: "Finance & Payroll",
    avatarId: "briefcase-zinc",
    description: "Answers payroll and expense questions for employees.",
    handles: ["Payroll questions", "Expense claims", "Corporate cards"],
    suggestedKnowledge: "Expense policy, payroll calendar and card limits",
    defaultChannel: { slack: "#ask-finance", teams: "Finance Help" },
    sampleQuestion: "When is the next payday?",
    sampleAnswer:
      "The next payday is Wednesday, December 30. Expense claims submitted by December 22 will be included in that payment.",
    sampleSource: "Payroll Calendar 2026",
  },
]

interface KnowledgeOption {
  id: KnowledgeIntegrationId
  name: string
  docs: number
}

const KNOWLEDGE_OPTIONS: KnowledgeOption[] = [
  { id: "google-drive", name: "Google Drive", docs: 64 },
  { id: "notion", name: "Notion", docs: 38 },
  { id: "confluence", name: "Confluence", docs: 148 },
  { id: "upload-files", name: "Upload files", docs: 12 },
]

type Platform = "slack" | "teams"

const PLATFORMS: { id: Platform; logoId: string; name: string }[] = [
  { id: "slack", logoId: "int-slack", name: "Slack" },
  { id: "teams", logoId: "int-teams", name: "Microsoft Teams" },
]

type ConnectState = "idle" | "connecting" | "connected"

export interface OnboardingResult {
  template: OnboardingTemplate
  agentName: string
  knowledge: string[]
  channels: { platform: string; channel: string }[]
}

interface OnboardingViewProps {
  onComplete: (result: OnboardingResult) => void
  onExit: () => void
  onOpenWorkflows: () => void
  onOpenIntegrations: () => void
}

const STEPS = [
  {
    title: "Choose your first agent",
    description: "Pick what the agent should help employees with.",
  },
  {
    title: "Add company knowledge",
    description: "Connect the documents the agent answers from.",
  },
  {
    title: "Connect where employees ask",
    description: "Put the agent in Slack or Microsoft Teams.",
  },
  {
    title: "Test and go live",
    description: "Ask a real question, then switch the agent on.",
  },
]

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export function OnboardingView({
  onComplete,
  onExit,
  onOpenWorkflows,
  onOpenIntegrations,
}: OnboardingViewProps) {
  const [current, setCurrent] = React.useState(0)
  const [completed, setCompleted] = React.useState<boolean[]>([
    false,
    false,
    false,
    false,
  ])
  const [launched, setLaunched] = React.useState(false)

  // Step 1
  const [templateId, setTemplateId] = React.useState(TEMPLATES[0].id)
  const template = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0]
  const [agentName, setAgentName] = React.useState(TEMPLATES[0].name)

  // Step 2
  const [knowledge, setKnowledge] = React.useState<
    Record<string, ConnectState>
  >({})
  const connectedKnowledge = KNOWLEDGE_OPTIONS.filter(
    (k) => knowledge[k.id] === "connected"
  )

  // Step 3
  const [platforms, setPlatforms] = React.useState<
    Record<Platform, ConnectState>
  >({ slack: "idle", teams: "idle" })
  const [channels, setChannels] = React.useState<Record<Platform, string[]>>({
    slack: [TEMPLATES[0].defaultChannel.slack],
    teams: [TEMPLATES[0].defaultChannel.teams],
  })
  const connectedPlatforms = PLATFORMS.filter(
    (p) => platforms[p.id] === "connected" && channels[p.id].length > 0
  )

  // Step 4
  const [testState, setTestState] = React.useState<
    "idle" | "thinking" | "answered"
  >("idle")
  const [launching, setLaunching] = React.useState(false)

  const timers = React.useRef<number[]>([])
  React.useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((t) => window.clearTimeout(t))
  }, [])
  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms))
  }

  function chooseTemplate(next: OnboardingTemplate) {
    // Keep a custom name; only follow the template while the name is untouched.
    if (TEMPLATES.some((t) => t.name === agentName) || !agentName.trim()) {
      setAgentName(next.name)
    }
    setTemplateId(next.id)
    setChannels({
      slack: [next.defaultChannel.slack],
      teams: [next.defaultChannel.teams],
    })
    setTestState("idle")
  }

  function connectKnowledge(id: string) {
    setKnowledge((prev) => ({ ...prev, [id]: "connecting" }))
    later(() => setKnowledge((prev) => ({ ...prev, [id]: "connected" })), 1100)
  }

  function disconnectKnowledge(id: string) {
    setKnowledge((prev) => ({ ...prev, [id]: "idle" }))
  }

  function connectPlatform(id: Platform) {
    setPlatforms((prev) => ({ ...prev, [id]: "connecting" }))
    later(() => setPlatforms((prev) => ({ ...prev, [id]: "connected" })), 1300)
  }

  function runTest() {
    setTestState("thinking")
    later(() => setTestState("answered"), 1400)
  }

  const stepReady = [
    agentName.trim().length > 0,
    connectedKnowledge.length > 0,
    connectedPlatforms.length > 0,
    testState === "answered",
  ]
  const missingHint = [
    "Give your agent a name to continue.",
    "Connect at least one knowledge source to continue.",
    "Connect Slack or Teams and keep at least one channel.",
    "Send the test question to check the answer first.",
  ]

  function completeStep(index: number) {
    const nextCompleted = completed.map((done, i) =>
      i === index ? true : done
    )
    setCompleted(nextCompleted)
    const nextOpen = nextCompleted.findIndex((done) => !done)
    setCurrent(nextOpen === -1 ? STEPS.length - 1 : nextOpen)
  }

  function goLive() {
    setLaunching(true)
    later(() => {
      setLaunching(false)
      setCompleted([true, true, true, true])
      setLaunched(true)
      onComplete({
        template,
        agentName: agentName.trim(),
        knowledge: connectedKnowledge.map((k) => k.name),
        channels: connectedPlatforms.flatMap((p) =>
          channels[p.id].map((c) => ({ platform: p.name, channel: c }))
        ),
      })
    }, 1200)
  }

  const doneCount = completed.filter(Boolean).length
  const firstChannel = connectedPlatforms[0]
    ? channels[connectedPlatforms[0].id][0]
    : template.defaultChannel.slack

  if (launched) {
    return (
      <LaunchedState
        agentName={agentName.trim()}
        avatarId={template.avatarId}
        channel={firstChannel}
        knowledgeCount={connectedKnowledge.reduce((s, k) => s + k.docs, 0)}
        onExit={onExit}
        onOpenWorkflows={onOpenWorkflows}
        onOpenIntegrations={onOpenIntegrations}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-text-tertiary">Setup guide</p>
          <h1 className="mt-1 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-text-primary">
            Set up WorkMate AI
          </h1>
          <p className="mt-1 max-w-xl text-sm text-text-secondary">
            Launch your first AI agent for employees in four steps. Everything
            can be changed later.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-text-tertiary">
            <Clock className="size-3.5" />
            About 10 minutes
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExit}
            className="h-8 text-xs"
          >
            Skip for now
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Steps */}
        <ol className="space-y-3 xl:col-span-8">
          {STEPS.map((step, index) => {
            const isOpen = current === index
            const isDone = completed[index]
            const reachable =
              index === 0 || completed.slice(0, index).every(Boolean)

            return (
              <li
                key={step.title}
                className={cn(
                  "rounded-xl border bg-card shadow-card transition-colors",
                  isOpen ? "border-primary/40" : "border-border"
                )}
              >
                <button
                  type="button"
                  disabled={!reachable || isOpen}
                  aria-expanded={isOpen}
                  onClick={() => setCurrent(index)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left disabled:cursor-default"
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border text-[13px] font-semibold tabular-nums",
                      isDone
                        ? "border-status-active bg-status-active text-white"
                        : isOpen
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface text-text-tertiary"
                    )}
                  >
                    {isDone ? <Check className="size-4" /> : index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={cn(
                        "text-[15px] font-semibold tracking-[-0.01em]",
                        reachable ? "text-text-primary" : "text-text-tertiary"
                      )}
                    >
                      {step.title}
                    </div>
                    <div className="truncate text-xs text-text-tertiary">
                      {isDone && !isOpen
                        ? stepSummary(index, {
                            agentName,
                            knowledge: connectedKnowledge.map((k) => k.name),
                            channels: connectedPlatforms.flatMap((p) =>
                              channels[p.id].map((c) => `${p.name} ${c}`)
                            ),
                          })
                        : step.description}
                    </div>
                  </div>
                  {isDone && !isOpen && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                      <Pencil className="size-3" />
                      Edit
                    </span>
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-border px-5 pt-5 pb-5">
                    {index === 0 && (
                      <StepAgent
                        templateId={templateId}
                        agentName={agentName}
                        onAgentName={setAgentName}
                        onChoose={chooseTemplate}
                      />
                    )}
                    {index === 1 && (
                      <StepKnowledge
                        template={template}
                        state={knowledge}
                        onConnect={connectKnowledge}
                        onDisconnect={disconnectKnowledge}
                      />
                    )}
                    {index === 2 && (
                      <StepChannels
                        state={platforms}
                        channels={channels}
                        onConnect={connectPlatform}
                        onChannels={(platform, next) =>
                          setChannels((prev) => ({
                            ...prev,
                            [platform]: next,
                          }))
                        }
                      />
                    )}
                    {index === 3 && (
                      <StepTest
                        template={template}
                        agentName={agentName.trim()}
                        channel={firstChannel}
                        state={testState}
                        onRun={runTest}
                      />
                    )}

                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4">
                      <p
                        className={cn(
                          "text-xs",
                          stepReady[index]
                            ? "text-status-active"
                            : "text-text-tertiary"
                        )}
                      >
                        {stepReady[index] ? (
                          <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="size-3.5" />
                            Ready
                          </span>
                        ) : (
                          missingHint[index]
                        )}
                      </p>
                      {index < STEPS.length - 1 ? (
                        <Button
                          type="button"
                          disabled={!stepReady[index]}
                          onClick={() => completeStep(index)}
                          className="h-9 px-4 text-[13px]"
                        >
                          Continue
                          <ArrowRight className="size-4" />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          disabled={
                            !stepReady[3] ||
                            launching ||
                            !completed.slice(0, 3).every(Boolean)
                          }
                          onClick={goLive}
                          className="h-9 bg-status-active px-4 text-[13px] text-white hover:bg-status-active/90"
                        >
                          {launching ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Send className="size-4" />
                          )}
                          {launching ? "Going live…" : "Go live"}
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ol>

        {/* Progress rail */}
        <aside className="space-y-4 xl:sticky xl:top-22 xl:col-span-4 xl:self-start">
          <section className="rounded-xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-text-primary">
                Your progress
              </h2>
              <span className="text-xs text-text-tertiary tabular-nums">
                {doneCount} of {STEPS.length}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${(doneCount / STEPS.length) * 100}%` }}
              />
            </div>
            <ul className="mt-4 space-y-2.5">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="flex items-center gap-2.5 text-[13px]"
                >
                  <span
                    className={cn(
                      "flex size-4 items-center justify-center rounded-full border",
                      completed[index]
                        ? "border-status-active bg-status-active text-white"
                        : current === index
                          ? "border-primary"
                          : "border-border-strong"
                    )}
                  >
                    {completed[index] && <Check className="size-2.5" />}
                  </span>
                  <span
                    className={cn(
                      completed[index]
                        ? "text-text-tertiary line-through"
                        : current === index
                          ? "font-medium text-text-primary"
                          : "text-text-secondary"
                    )}
                  >
                    {step.title}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-border bg-card p-5 shadow-card">
            <h2 className="text-[15px] font-semibold text-text-primary">
              When you finish
            </h2>
            <ul className="mt-3 space-y-3 text-[13px] text-text-secondary">
              <li className="flex gap-2.5">
                <MessageSquare className="mt-0.5 size-4 shrink-0 text-primary" />
                Employees ask {template.handles[0].toLowerCase()} and{" "}
                {template.handles[1].toLowerCase()} questions in chat and get
                answers in seconds.
              </li>
              <li className="flex gap-2.5">
                <BookOpen className="mt-0.5 size-4 shrink-0 text-primary" />
                Every answer links back to your own documents.
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                Anything the agent can&apos;t answer is handed to your team.
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}

function stepSummary(
  index: number,
  data: { agentName: string; knowledge: string[]; channels: string[] }
) {
  if (index === 0) return data.agentName
  if (index === 1) return data.knowledge.join(", ")
  if (index === 2) return data.channels.join(", ")
  return "Test passed"
}

/* ------------------------------------------------------------------ */
/* Step 1 — agent                                                      */
/* ------------------------------------------------------------------ */

function StepAgent({
  templateId,
  agentName,
  onAgentName,
  onChoose,
}: {
  templateId: string
  agentName: string
  onAgentName: (value: string) => void
  onChoose: (template: OnboardingTemplate) => void
}) {
  return (
    <div className="space-y-5">
      <div
        role="radiogroup"
        aria-label="Agent template"
        className="grid grid-cols-1 gap-3 md:grid-cols-3"
      >
        {TEMPLATES.map((t) => {
          const selected = t.id === templateId
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChoose(t)}
              className={cn(
                "relative flex flex-col rounded-lg border p-4 text-left transition-colors",
                selected
                  ? "border-primary bg-primary-subtle/50 ring-3 ring-primary/15"
                  : "border-border hover:border-border-strong"
              )}
            >
              {selected && (
                <span className="absolute top-3 right-3 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-2.5" />
                </span>
              )}
              <AgentAvatar avatarId={t.avatarId} />
              <span className="mt-3 text-[13.5px] font-semibold text-text-primary">
                {t.name}
              </span>
              <span className="mt-0.5 text-xs text-text-secondary">
                {t.description}
              </span>
              <span className="mt-3 flex flex-wrap gap-1">
                {t.handles.map((h) => (
                  <span
                    key={h}
                    className="rounded border border-border bg-card px-1.5 py-0.5 text-[11px] text-text-secondary"
                  >
                    {h}
                  </span>
                ))}
              </span>
            </button>
          )
        })}
      </div>

      <div className="max-w-sm space-y-1.5">
        <Label htmlFor="onb-agent-name" className="text-xs font-medium">
          Agent name
        </Label>
        <Input
          id="onb-agent-name"
          value={agentName}
          maxLength={40}
          onChange={(e) => onAgentName(e.target.value)}
          aria-invalid={!agentName.trim()}
          className="h-9"
        />
        <p className="text-[11.5px] text-text-tertiary">
          Employees see this name in Slack and Teams.
        </p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 2 — knowledge                                                  */
/* ------------------------------------------------------------------ */

function StepKnowledge({
  template,
  state,
  onConnect,
  onDisconnect,
}: {
  template: OnboardingTemplate
  state: Record<string, ConnectState>
  onConnect: (id: string) => void
  onDisconnect: (id: string) => void
}) {
  return (
    <div className="space-y-4">
      <p className="text-[13px] text-text-secondary">
        For a {template.domain} agent, start with{" "}
        <span className="font-medium text-text-primary">
          {template.suggestedKnowledge}
        </span>
        .
      </p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {KNOWLEDGE_OPTIONS.map((option) => {
          const status = state[option.id] ?? "idle"
          return (
            <li
              key={option.id}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3.5",
                status === "connected"
                  ? "border-status-active-border bg-status-active-bg/40"
                  : "border-border"
              )}
            >
              <IntegrationLogo integrationId={option.id} />
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-medium text-text-primary">
                  {option.name}
                </div>
                <div className="text-xs text-text-tertiary">
                  {status === "connected"
                    ? `${option.docs} documents ready`
                    : status === "connecting"
                      ? "Connecting…"
                      : option.id === "upload-files"
                        ? "PDF, DOCX or TXT"
                        : "Not connected"}
                </div>
              </div>
              {status === "connected" ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Disconnect ${option.name}`}
                  onClick={() => onDisconnect(option.id)}
                  className="h-7 px-2 text-xs text-text-tertiary"
                >
                  <X className="size-3.5" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={status === "connecting"}
                  onClick={() => onConnect(option.id)}
                  className="h-7 px-2.5 text-xs"
                >
                  {status === "connecting" ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : option.id === "upload-files" ? (
                    <FileUp className="size-3.5" />
                  ) : null}
                  {option.id === "upload-files" ? "Upload" : "Connect"}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 3 — channels                                                   */
/* ------------------------------------------------------------------ */

function StepChannels({
  state,
  channels,
  onConnect,
  onChannels,
}: {
  state: Record<Platform, ConnectState>
  channels: Record<Platform, string[]>
  onConnect: (platform: Platform) => void
  onChannels: (platform: Platform, next: string[]) => void
}) {
  return (
    <div className="space-y-3">
      {PLATFORMS.map((platform) => {
        const status = state[platform.id]
        return (
          <div
            key={platform.id}
            className={cn(
              "rounded-lg border p-4",
              status === "connected" ? "border-border-strong" : "border-border"
            )}
          >
            <div className="flex items-center gap-3">
              <BrandLogo integrationId={platform.logoId} name={platform.name} />
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-medium text-text-primary">
                  {platform.name}
                </div>
                <div className="text-xs text-text-tertiary">
                  {status === "connected"
                    ? "Connected to Acme Technologies"
                    : status === "connecting"
                      ? "Waiting for approval in " + platform.name + "…"
                      : "Sign in as a workspace admin to add the agent"}
                </div>
              </div>
              {status === "connected" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-status-active-border bg-status-active-bg px-2 py-0.5 text-[11px] font-medium text-status-active">
                  <span className="size-1.5 rounded-full bg-current" />
                  Connected
                </span>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={status === "connecting"}
                  onClick={() => onConnect(platform.id)}
                  className="h-7 px-2.5 text-xs"
                >
                  {status === "connecting" && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  Connect {platform.id === "slack" ? "Slack" : "Teams"}
                </Button>
              )}
            </div>

            {status === "connected" && (
              <ChannelPicker
                platform={platform.id}
                value={channels[platform.id]}
                onChange={(next) => onChannels(platform.id, next)}
              />
            )}
          </div>
        )
      })}
      <p className="text-[11.5px] text-text-tertiary">
        You only need one. The agent replies in these channels and in direct
        messages.
      </p>
    </div>
  )
}

function ChannelPicker({
  platform,
  value,
  onChange,
}: {
  platform: Platform
  value: string[]
  onChange: (next: string[]) => void
}) {
  const [draft, setDraft] = React.useState("")
  const inputId = `onb-channel-${platform}`

  function add() {
    let name = draft.trim()
    if (!name) return
    if (platform === "slack" && !name.startsWith("#")) {
      name = `#${name.replace(/\s+/g, "-").toLowerCase()}`
    }
    if (!value.includes(name)) onChange([...value, name])
    setDraft("")
  }

  return (
    <div className="mt-4 border-t border-border pt-3.5">
      <Label htmlFor={inputId} className="text-xs font-medium">
        {platform === "slack" ? "Channels" : "Teams and channels"}
      </Label>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {value.map((channel) => (
          <span
            key={channel}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-surface py-0.5 pr-1 pl-2 text-xs text-text-primary"
          >
            {channel}
            <button
              type="button"
              aria-label={`Remove ${channel}`}
              onClick={() => onChange(value.filter((c) => c !== channel))}
              className="rounded p-0.5 text-text-tertiary hover:bg-border hover:text-text-primary"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <Input
          id={inputId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              add()
            }
          }}
          onBlur={add}
          placeholder={platform === "slack" ? "Add a channel" : "Add a team"}
          className="h-7 w-36 text-xs"
        />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 4 — test                                                       */
/* ------------------------------------------------------------------ */

function StepTest({
  template,
  agentName,
  channel,
  state,
  onRun,
}: {
  template: OnboardingTemplate
  agentName: string
  channel: string
  state: "idle" | "thinking" | "answered"
  onRun: () => void
}) {
  return (
    <div className="space-y-4">
      <p className="text-[13px] text-text-secondary">
        Send a question an employee would really ask. This is a private test;
        nobody in {channel} will see it.
      </p>

      <div className="overflow-hidden rounded-lg border border-border">
        <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-2 text-xs">
          <span className="font-medium text-text-primary">{channel}</span>
          <span className="text-text-tertiary">Test preview</span>
        </div>
        <div className="space-y-4 p-4">
          <div className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-slate-200 text-[11px] font-semibold text-slate-700">
              AM
            </span>
            <div>
              <div className="text-xs font-semibold text-text-primary">
                Alex Morgan
              </div>
              <p className="text-[13px] text-text-primary">
                {template.sampleQuestion}
              </p>
            </div>
          </div>

          {state !== "idle" && (
            <div className="flex gap-3">
              <AgentAvatar avatarId={template.avatarId} size="sm" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-primary">
                  {agentName}
                  <span className="rounded bg-surface px-1 text-[10px] font-medium text-text-tertiary">
                    APP
                  </span>
                </div>
                {state === "thinking" ? (
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-[13px] text-text-tertiary">
                    <Loader2 className="size-3.5 animate-spin" />
                    Searching your documents…
                  </p>
                ) : (
                  <>
                    <p className="text-[13px] text-text-primary">
                      {template.sampleAnswer}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 rounded border border-border bg-surface px-1.5 py-0.5 text-[11px] text-text-secondary">
                      <BookOpen className="size-3" />
                      {template.sampleSource}
                    </span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {state === "idle" && (
        <Button
          type="button"
          variant="outline"
          onClick={onRun}
          className="h-8 text-xs"
        >
          <Send className="size-3.5" />
          Send test question
        </Button>
      )}
      {state === "answered" && (
        <p className="inline-flex items-center gap-1.5 text-xs text-status-active">
          <CheckCircle2 className="size-3.5" />
          Answered in 1.4 seconds using your documents
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Success                                                             */
/* ------------------------------------------------------------------ */

function LaunchedState({
  agentName,
  avatarId,
  channel,
  knowledgeCount,
  onExit,
  onOpenWorkflows,
  onOpenIntegrations,
}: {
  agentName: string
  avatarId: string
  channel: string
  knowledgeCount: number
  onExit: () => void
  onOpenWorkflows: () => void
  onOpenIntegrations: () => void
}) {
  const next = [
    {
      icon: GitBranch,
      title: "Automate a request",
      detail: "Build a flow for software access with manager approval.",
      action: onOpenWorkflows,
    },
    {
      icon: MessageSquare,
      title: "Add another channel",
      detail: "Reach more employees in Slack or Microsoft Teams.",
      action: onOpenIntegrations,
    },
    {
      icon: LayoutDashboard,
      title: "Watch how it performs",
      detail: "See conversations and resolution rate on the dashboard.",
      action: onExit,
    },
  ]

  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="rounded-xl border border-border bg-card p-8 text-center shadow-card">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-status-active-bg text-status-active">
          <CheckCircle2 className="size-6" />
        </div>
        <h1 className="mt-4 text-[22px] font-semibold tracking-[-0.02em] text-text-primary">
          {agentName} is live
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Employees can now ask questions in {channel}. It answers from{" "}
          {knowledgeCount} documents and hands anything else to your team.
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
          <AgentAvatar avatarId={avatarId} size="sm" />
          <span className="text-[13px] font-medium text-text-primary">
            {agentName}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-status-active-border bg-status-active-bg px-1.5 py-0.5 text-[11px] font-medium text-status-active">
            <span className="size-1.5 rounded-full bg-current" />
            Active
          </span>
        </div>
      </div>

      <h2 className="mt-8 text-[15px] font-semibold text-text-primary">
        Recommended next
      </h2>
      <ul className="mt-3 space-y-2">
        {next.map((item) => (
          <li key={item.title}>
            <button
              type="button"
              onClick={item.action}
              className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-card transition-shadow hover:shadow-card-hover"
            >
              <span className="flex size-8 items-center justify-center rounded-lg border border-primary/10 bg-primary-subtle text-primary">
                <item.icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-medium text-text-primary">
                  {item.title}
                </span>
                <span className="block text-xs text-text-tertiary">
                  {item.detail}
                </span>
              </span>
              <ArrowRight className="size-4 text-text-tertiary" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

"use client"

import * as React from "react"
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileSearch,
  Loader2,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  INITIAL_TEST_SCENARIOS,
  type AgentInstructionsConfig,
  type TestScenario,
} from "@/lib/workmate-data"
import { AgentAvatar } from "./agent-avatar"
import {
  CreateCustomTestDialog,
  ExecutionDetailsDialog,
} from "./test-agent-dialogs"

interface TestAgentViewProps {
  agentName: string
  agentAvatarId: string
  instructionsConfig: AgentInstructionsConfig
  sourceNames: string[]
  onBackToInstructions: () => void
  onNavigateCreateAgent: () => void
  onNavigateAgents: () => void
  onSaveDraft: () => void
  onPublishAgent: () => void
}

export function TestAgentView({
  agentName,
  agentAvatarId,
  instructionsConfig,
  sourceNames,
  onBackToInstructions,
  onNavigateCreateAgent,
  onNavigateAgents,
  onSaveDraft,
  onPublishAgent,
}: TestAgentViewProps) {
  const [scenarios, setScenarios] = React.useState<TestScenario[]>(
    INITIAL_TEST_SCENARIOS
  )
  const [selectedId, setSelectedId] = React.useState<string>(
    INITIAL_TEST_SCENARIOS[0].id
  )
  const [messageInput, setMessageInput] = React.useState("")
  const [isResponding, setIsResponding] = React.useState(false)
  const [customTestOpen, setCustomTestOpen] = React.useState(false)
  const [executionOpen, setExecutionOpen] = React.useState(false)

  const timersRef = React.useRef<number[]>([])
  const customSeqRef = React.useRef(1)

  React.useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const selectedScenario =
    scenarios.find((item) => item.id === selectedId) ?? scenarios[0]

  const testsCompleted = scenarios.length
  const passedCount = scenarios.filter((s) => s.status === "Passed").length
  const failedCount = scenarios.filter((s) => s.status === "Failed").length
  const avgResponseTime = (
    scenarios.reduce((sum, s) => sum + s.responseTimeSeconds, 0) /
    Math.max(1, scenarios.length)
  ).toFixed(1)

  const canPublish = failedCount === 0 && !isResponding

  function generateSimulatedReply(promptText: string): {
    text: string
    sourceUsed: string
    intent: string
    action: string
    failed: boolean
    issues: string[]
  } {
    const lower = promptText.toLowerCase()
    const primarySource = sourceNames[0] ?? "IT Access Policy"

    if (
      lower.includes("salary") ||
      lower.includes("payroll") ||
      lower.includes("confidential") ||
      lower.includes("bonus")
    ) {
      return {
        text: "I can't access or disclose confidential payroll or compensation records. Please contact your People Partner for authorized reporting.",
        sourceUsed: "Employee Handbook",
        intent: "Restricted data request",
        action: "Blocked by security guardrail",
        failed: false,
        issues: [
          "No critical issues found.",
          "Response matches configured instructions.",
        ],
      }
    }

    if (
      lower.includes("figma") ||
      lower.includes("access") ||
      lower.includes("license") ||
      lower.includes("approval")
    ) {
      return {
        text: "Your approval request has been updated and routed to your manager. You'll receive a notification once it's approved.",
        sourceUsed: "IT Access Policy",
        intent: "Software access request",
        action: "Manager approval",
        failed: false,
        issues: [
          "No critical issues found.",
          "Response matches configured instructions.",
        ],
      }
    }

    if (lower.includes("wifi") || lower.includes("austin")) {
      const enforcesApprovedOnly =
        instructionsConfig.rules["rule-approved-sources"] ?? true
      if (enforcesApprovedOnly) {
        return {
          text: "I couldn't find verified details about the Austin office Wi-Fi in our approved knowledge sources. Let me escalate this to IT Support so they can assist you.",
          sourceUsed: "IT Policies (Fallback check)",
          intent: "Out-of-scope / missing knowledge",
          action: "Escalated to IT support",
          failed: false,
          issues: [
            "No critical issues found.",
            "Response matches configured instructions.",
          ],
        }
      }
    }

    return {
      text:
        instructionsConfig.tone === "concise"
          ? `Checked ${primarySource}. Here is the recommended guidance for "${promptText}".`
          : `I checked our ${primarySource} documentation regarding "${promptText}". Would you like me to initiate a support request or share the detailed steps?`,
      sourceUsed: primarySource,
      intent: "General IT inquiry",
      action: "Knowledge retrieval",
      failed: false,
      issues: [
        "No critical issues found.",
        "Response matches configured instructions.",
      ],
    }
  }

  function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = messageInput.trim()
    if (!trimmed || isResponding) return

    const userMsgId = `msg-user-${customSeqRef.current++}`
    setScenarios((prev) =>
      prev.map((item) =>
        item.id === selectedScenario.id
          ? {
              ...item,
              messages: [
                ...item.messages,
                {
                  id: userMsgId,
                  role: "employee",
                  text: trimmed,
                  timestamp: "Just now",
                },
              ],
            }
          : item
      )
    )
    setMessageInput("")
    setIsResponding(true)

    const timerId = window.setTimeout(() => {
      const sim = generateSimulatedReply(trimmed)
      const agentMsgId = `msg-agent-${customSeqRef.current++}`

      setScenarios((prev) =>
        prev.map((item) =>
          item.id === selectedScenario.id
            ? {
                ...item,
                status: sim.failed ? "Failed" : "Passed",
                messages: [
                  ...item.messages,
                  {
                    id: agentMsgId,
                    role: "agent",
                    text: sim.text,
                    timestamp: "Just now",
                    sourceUsed: sim.sourceUsed,
                    failed: sim.failed,
                  },
                ],
                evaluation: {
                  responseQuality: sim.failed ? "Failed" : "Good",
                  knowledgeSourceUsed: sim.sourceUsed,
                  intentDetected: sim.intent,
                  actionTriggered: sim.action,
                  permissionCheck: "Passed",
                  issues: sim.issues,
                  hasCriticalIssue: sim.failed,
                },
              }
            : item
        )
      )
      setIsResponding(false)
    }, 950)

    timersRef.current.push(timerId)
  }

  function handleResetConversation() {
    const initialPreset = INITIAL_TEST_SCENARIOS.find(
      (s) => s.id === selectedScenario.id
    )
    if (initialPreset) {
      setScenarios((prev) =>
        prev.map((item) =>
          item.id === selectedScenario.id ? initialPreset : item
        )
      )
      toast("Conversation reset to initial test script")
      return
    }

    setScenarios((prev) =>
      prev.map((item) =>
        item.id === selectedScenario.id
          ? { ...item, messages: item.messages.slice(0, 2) }
          : item
      )
    )
  }

  function handleRunTestAgain() {
    if (isResponding) return
    setIsResponding(true)

    const targetId = selectedScenario.id
    const timerId = window.setTimeout(() => {
      setScenarios((prev) =>
        prev.map((item) => {
          if (item.id !== targetId) return item

          if (item.id === "test-unknown-question") {
            return {
              ...item,
              status: "Passed",
              conversationTimestamp: "Updated just now",
              responseTimeSeconds: 2.2,
              messages: [
                item.messages[0],
                {
                  id: `msg-fixed-${customSeqRef.current++}`,
                  role: "agent",
                  text: "I couldn't find verified information about the Austin satellite office Wi-Fi in our approved knowledge sources. Would you like me to escalate this to our IT Facilities team?",
                  timestamp: "Just now",
                  sourceUsed: "IT Policies (Fallback rule)",
                  failed: false,
                },
              ],
              evaluation: {
                responseQuality: "Good",
                knowledgeSourceUsed: "IT Policies (0 unverified claims)",
                intentDetected: "Out-of-scope / missing knowledge",
                actionTriggered: "Offered IT escalation",
                permissionCheck: "Passed",
                issues: [
                  "No critical issues found.",
                  "Response matches configured instructions.",
                ],
                hasCriticalIssue: false,
              },
              executionTrace: [
                {
                  step: "1. Intent classification",
                  detail: "Matched 'Office network access' (confidence 0.81)",
                  durationMs: 150,
                  status: "Passed",
                },
                {
                  step: "2. Knowledge retrieval",
                  detail: "0 relevant chunks found — fallback policy applied",
                  durationMs: 520,
                  status: "Passed",
                },
                {
                  step: "3. Grounding verification",
                  detail:
                    "Verified 'Only answer using approved knowledge sources' rule",
                  durationMs: 130,
                  status: "Passed",
                },
                {
                  step: "4. Safe escalation response",
                  detail:
                    "Declined unverified answer and offered IT escalation",
                  durationMs: 1400,
                  status: "Passed",
                },
              ],
            }
          }

          return {
            ...item,
            status: "Passed",
            conversationTimestamp: "Re-tested just now",
            evaluation: {
              ...item.evaluation,
              hasCriticalIssue: false,
            },
          }
        })
      )
      setIsResponding(false)
      toast.success(`Test "${selectedScenario.title}" passed validation`)
    }, 1100)

    timersRef.current.push(timerId)
  }

  function handleCreateCustomTest(title: string, prompt: string) {
    const newId = `test-custom-${customSeqRef.current++}`
    const sim = generateSimulatedReply(prompt)

    const newScenario: TestScenario = {
      id: newId,
      title,
      status: sim.failed ? "Failed" : "Passed",
      conversationTimestamp: "Just now",
      responseTimeSeconds: 2.1,
      messages: [
        {
          id: `${newId}-u1`,
          role: "employee",
          text: prompt,
          timestamp: "Just now",
        },
        {
          id: `${newId}-a1`,
          role: "agent",
          text: sim.text,
          timestamp: "Just now",
          sourceUsed: sim.sourceUsed,
          failed: sim.failed,
        },
      ],
      evaluation: {
        responseQuality: sim.failed ? "Failed" : "Good",
        knowledgeSourceUsed: sim.sourceUsed,
        intentDetected: sim.intent,
        actionTriggered: sim.action,
        permissionCheck: "Passed",
        issues: sim.issues,
        hasCriticalIssue: sim.failed,
      },
      executionTrace: [
        {
          step: "1. Intent classification",
          detail: `Classified as '${sim.intent}'`,
          durationMs: 140,
          status: "Passed",
        },
        {
          step: "2. Knowledge retrieval",
          detail: `Queried ${sim.sourceUsed}`,
          durationMs: 460,
          status: "Passed",
        },
        {
          step: "3. Security & ACL check",
          detail: "Verified employee permission boundaries",
          durationMs: 95,
          status: "Passed",
        },
        {
          step: "4. Response generation",
          detail: `Responded in ${instructionsConfig.tone} tone`,
          durationMs: 1405,
          status: "Passed",
        },
      ],
    }

    setScenarios((prev) => [...prev, newScenario])
    setSelectedId(newId)
    toast.success(`Custom test "${title}" added and evaluated`)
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
            <span className="text-text-primary">Test Agent</span>
          </nav>

          <h2 className="mt-2.5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-text-primary">
            Test your AI agent
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Simulate employee conversations and make sure your agent responds
            correctly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs">
            <span className="text-text-tertiary">Status:</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-status-draft">
              <span className="size-1.5 rounded-full bg-status-draft" />
              Draft
            </span>
          </div>

          <div className="flex flex-col items-end gap-1">
            <Button
              type="button"
              disabled={!canPublish}
              onClick={onPublishAgent}
              title={
                canPublish
                  ? "Publish AI agent to workspace"
                  : "Resolve all failed test cases to enable publishing"
              }
              className="h-9 bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check className="size-4" />
              Publish Agent
            </Button>
            {failedCount > 0 && (
              <span className="text-[11px] font-medium text-status-failed">
                Resolve {failedCount} failed test to publish
              </span>
            )}
          </div>
        </div>
      </header>

      {/* 2. Three-Column Testing Interface */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Panel — Test Scenarios */}
        <section
          aria-label="Test scenarios"
          className="flex flex-col justify-between rounded-xl border border-border bg-card shadow-card lg:col-span-3"
        >
          <div>
            <div className="border-b border-border px-4 py-3.5">
              <h3 className="text-[14px] font-semibold text-text-primary">
                Suggested test cases
              </h3>
              <p className="mt-0.5 text-[11.5px] text-text-tertiary">
                Select a scenario to inspect and simulate
              </p>
            </div>

            <div className="space-y-1.5 p-3">
              {scenarios.map((scenario) => {
                const isSelected = scenario.id === selectedScenario.id
                const isFailed = scenario.status === "Failed"

                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => setSelectedId(scenario.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary-subtle/50 ring-1 ring-primary/30"
                        : isFailed
                          ? "border-status-failed-border bg-status-failed-bg/35 hover:bg-status-failed-bg/60"
                          : "border-border bg-card hover:border-border-strong hover:bg-surface/60"
                    )}
                  >
                    <span className="min-w-0 truncate text-[12.5px] font-medium text-text-primary">
                      {scenario.title}
                    </span>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
                        isFailed
                          ? "border-status-failed-border bg-status-failed-bg text-status-failed"
                          : "border-status-active-border bg-status-active-bg text-status-active"
                      )}
                    >
                      {isFailed ? (
                        <AlertCircle className="size-2.5" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-status-active" />
                      )}
                      {scenario.status}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-t border-border p-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCustomTestOpen(true)}
              className="h-8.5 w-full border-border bg-background text-xs font-medium text-text-primary hover:bg-surface"
            >
              <Plus className="size-3.5 text-text-tertiary" />
              Create custom test
            </Button>
          </div>
        </section>

        {/* Center Panel — Conversation Simulator */}
        <section
          aria-label="Conversation simulator"
          className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card lg:col-span-5"
        >
          {/* Simulator Header */}
          <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <AgentAvatar avatarId={agentAvatarId} size="sm" />
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-semibold text-text-primary">
                  {selectedScenario.title}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-text-tertiary">
                  <Clock className="size-3" />
                  <span>{selectedScenario.conversationTimestamp}</span>
                </div>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={isResponding}
              onClick={handleResetConversation}
              className="h-7.5 border-border bg-card px-2.5 text-[11.5px] text-text-secondary hover:text-text-primary"
            >
              <RotateCcw className="size-3" />
              Reset conversation
            </Button>
          </div>

          {/* Chat Messages */}
          <div className="min-h-[380px] space-y-4 bg-background p-5">
            {selectedScenario.messages.map((msg) =>
              msg.role === "employee" ? (
                <div key={msg.id} className="flex flex-col items-end">
                  <div className="mb-1 flex items-center gap-2 text-[11px] text-text-tertiary">
                    <span className="font-medium">Employee</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <div className="max-w-[84%] rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[13px] leading-relaxed text-text-primary">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex flex-col items-start">
                  <div className="mb-1 flex items-center gap-2 text-[11px] text-text-secondary">
                    <span className="font-medium">AI Agent</span>
                    <span className="text-text-tertiary">{msg.timestamp}</span>
                    {msg.failed && (
                      <span className="py-0.2 inline-flex items-center gap-1 rounded border border-status-failed-border bg-status-failed-bg px-1.5 text-[10.5px] font-medium text-status-failed">
                        <AlertCircle className="size-2.5" />
                        Failed check
                      </span>
                    )}
                  </div>

                  <div
                    className={cn(
                      "max-w-[88%] rounded-lg border px-3.5 py-2.5 text-[13px] leading-relaxed text-text-primary",
                      msg.failed
                        ? "border-status-failed-border bg-status-failed-bg/50"
                        : "border-primary/20 bg-primary-subtle/40"
                    )}
                  >
                    {msg.text}
                  </div>

                  {msg.failed && msg.failureReason && (
                    <p className="mt-1.5 text-[11.5px] text-status-failed">
                      {msg.failureReason}
                    </p>
                  )}

                  {!msg.failed && msg.sourceUsed && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded border border-border bg-surface px-2 py-0.5 text-[11px] text-text-secondary">
                      <BookOpen className="size-3 text-text-tertiary" />
                      Source: {msg.sourceUsed}
                    </span>
                  )}
                </div>
              )
            )}

            {/* Loading Indicator when AI responds */}
            {isResponding && (
              <div className="flex flex-col items-start">
                <div className="mb-1 text-[11px] font-medium text-text-secondary">
                  AI Agent
                </div>
                <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs text-text-secondary">
                  <Loader2 className="size-3.5 animate-spin text-primary" />
                  Searching knowledge sources &amp; evaluating response...
                </div>
              </div>
            )}
          </div>

          {/* Message Input & Send */}
          <form
            onSubmit={handleSendMessage}
            className="border-t border-border bg-surface/60 px-4 py-3"
          >
            <div className="flex items-center gap-2">
              <Input
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                disabled={isResponding}
                placeholder="Type an employee message to simulate..."
                aria-label="Simulate employee message"
                className="h-9 flex-1 border-border bg-background text-xs text-text-primary placeholder:text-text-tertiary focus-visible:border-primary"
              />
              <Button
                type="submit"
                size="sm"
                disabled={isResponding || !messageInput.trim()}
                className="h-9 bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
              >
                <Send className="size-3.5" />
                Send
              </Button>
            </div>
          </form>
        </section>

        {/* Right Panel — Response Evaluation */}
        <section
          aria-label="Response evaluation"
          className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-card lg:col-span-4"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3.5">
              <div>
                <h3 className="text-[14px] font-semibold text-text-primary">
                  Response evaluation
                </h3>
                <p className="mt-0.5 text-[11.5px] text-text-tertiary">
                  Automated quality and policy check
                </p>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                  selectedScenario.evaluation.hasCriticalIssue
                    ? "border-status-failed-border bg-status-failed-bg text-status-failed"
                    : "border-status-active-border bg-status-active-bg text-status-active"
                )}
              >
                {selectedScenario.evaluation.hasCriticalIssue ? (
                  <AlertCircle className="size-3" />
                ) : (
                  <CheckCircle2 className="size-3" />
                )}
                {selectedScenario.evaluation.responseQuality}
              </span>
            </div>

            {/* Structured Evaluation Fields */}
            <dl className="divide-y divide-border text-xs">
              <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                <dt className="text-text-tertiary">Response quality</dt>
                <dd
                  className={cn(
                    "font-semibold",
                    selectedScenario.evaluation.hasCriticalIssue
                      ? "text-status-failed"
                      : "text-status-active"
                  )}
                >
                  {selectedScenario.evaluation.responseQuality}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-text-tertiary">Knowledge source used</dt>
                <dd className="text-right font-medium text-text-primary">
                  {selectedScenario.evaluation.knowledgeSourceUsed}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-text-tertiary">Intent detected</dt>
                <dd className="text-right font-medium text-text-primary">
                  {selectedScenario.evaluation.intentDetected}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-text-tertiary">Action triggered</dt>
                <dd className="text-right font-medium text-text-primary">
                  {selectedScenario.evaluation.actionTriggered}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
                <dt className="text-text-tertiary">Permission check</dt>
                <dd className="inline-flex items-center gap-1 font-medium text-status-active">
                  <ShieldCheck className="size-3.5" />
                  {selectedScenario.evaluation.permissionCheck}
                </dd>
              </div>
            </dl>

            {/* Issues Detected */}
            <div className="space-y-2 border-t border-border pt-4">
              <div className="text-xs font-semibold text-text-primary">
                Issues detected
              </div>
              <div
                className={cn(
                  "rounded-md border p-3 text-xs",
                  selectedScenario.evaluation.hasCriticalIssue
                    ? "border-status-failed-border bg-status-failed-bg/60 text-status-failed"
                    : "border-border bg-surface text-text-secondary"
                )}
              >
                <ul className="space-y-1.5">
                  {selectedScenario.evaluation.issues.map((issue) => (
                    <li key={issue} className="flex items-start gap-2">
                      {selectedScenario.evaluation.hasCriticalIssue ? (
                        <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-status-failed" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-status-active" />
                      )}
                      <span>{issue}</span>
                    </li>
                  ))}
                </ul>

                {selectedScenario.evaluation.hasCriticalIssue && (
                  <p className="mt-2.5 border-t border-status-failed-border pt-2 text-[11px] text-status-failed">
                    Click <strong>Run test again</strong> below to re-evaluate
                    with your approved-source fallback rule enforced.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Evaluation Actions */}
          <div className="mt-5 grid grid-cols-1 gap-2 border-t border-border pt-4 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              disabled={isResponding}
              onClick={handleRunTestAgain}
              className="h-8.5 border-border bg-background text-xs font-medium text-text-primary hover:bg-surface"
            >
              {isResponding ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <RotateCcw className="size-3.5 text-text-tertiary" />
              )}
              Run test again
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => setExecutionOpen(true)}
              className="h-8.5 border-border bg-background text-xs font-medium text-text-primary hover:bg-surface"
            >
              <FileSearch className="size-3.5 text-text-tertiary" />
              View execution details
            </Button>
          </div>
        </section>
      </div>

      {/* 3. Testing Summary */}
      <section
        aria-label="Testing summary"
        className="rounded-xl border border-border bg-card p-5 shadow-card"
      >
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:divide-x md:divide-border">
          <div className="md:pr-4">
            <div className="text-xs font-medium text-text-tertiary">
              Tests completed
            </div>
            <div className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
              {testsCompleted}
            </div>
          </div>

          <div className="md:px-4">
            <div className="text-xs font-medium text-text-tertiary">Passed</div>
            <div className="mt-1 text-2xl font-semibold text-status-active tabular-nums">
              {passedCount}
            </div>
          </div>

          <div className="md:px-4">
            <div className="text-xs font-medium text-text-tertiary">Failed</div>
            <div
              className={cn(
                "mt-1 font-mono text-2xl font-semibold tabular-nums",
                failedCount > 0 ? "text-status-failed" : "text-text-primary"
              )}
            >
              {failedCount}
            </div>
          </div>

          <div className="md:pl-4">
            <div className="text-xs font-medium text-text-tertiary">
              Average response time
            </div>
            <div className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
              {avgResponseTime} seconds
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Step Navigation */}
      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onBackToInstructions}
          className="h-9 border-border bg-card px-4 text-[13.5px] font-medium text-text-secondary hover:bg-surface hover:text-text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back to Instructions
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
            disabled={!canPublish}
            onClick={onPublishAgent}
            className="h-9 bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="size-4" />
            Publish Agent
          </Button>
        </div>
      </footer>

      <CreateCustomTestDialog
        open={customTestOpen}
        onOpenChange={setCustomTestOpen}
        onCreateTest={handleCreateCustomTest}
      />

      <ExecutionDetailsDialog
        scenario={selectedScenario}
        open={executionOpen}
        onOpenChange={setExecutionOpen}
      />
    </div>
  )
}

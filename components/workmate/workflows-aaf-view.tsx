"use client"

import * as React from "react"
import {
  Check,
  CheckCircle2,
  ClipboardList,
  GitBranch,
  Loader2,
  MessageSquare,
  Play,
  Plug,
  Plus,
  Trash2,
  UserCheck,
  Zap,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type {
  ActionFlowDefinition,
  ActionFlowStep,
  ActionFlowStepType,
} from "@/lib/workmate-data"

const STEP_TYPE_META: Record<
  ActionFlowStepType,
  {
    label: string
    icon: React.ComponentType<{ className?: string }>
    chip: string
  }
> = {
  trigger: {
    label: "Trigger",
    icon: Zap,
    chip: "border-blue-200 bg-blue-50 text-blue-600",
  },
  collect: {
    label: "Collect input",
    icon: ClipboardList,
    chip: "border-violet-200 bg-violet-50 text-violet-600",
  },
  condition: {
    label: "Condition",
    icon: GitBranch,
    chip: "border-amber-200 bg-amber-50 text-amber-700",
  },
  approval: {
    label: "Approval",
    icon: UserCheck,
    chip: "border-teal-200 bg-teal-50 text-teal-700",
  },
  action: {
    label: "System action",
    icon: Plug,
    chip: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  reply: {
    label: "Reply",
    icon: MessageSquare,
    chip: "border-slate-200 bg-slate-50 text-slate-600",
  },
}

const CONNECTOR_OPTIONS = [
  "Slack / Microsoft Teams",
  "WorkMate AI Form",
  "Slack & Teams Adaptive Card",
  "Okta Identity",
  "Jira Service Management",
  "Workday HRIS",
  "NetSuite Finance",
  "WorkMate AI Reply",
]

interface WorkflowsAafViewProps {
  flows: ActionFlowDefinition[]
  onFlowsChange: React.Dispatch<React.SetStateAction<ActionFlowDefinition[]>>
  onPublishFlow: (flowName: string) => void
}

export function WorkflowsAafView({
  flows,
  onFlowsChange,
  onPublishFlow,
}: WorkflowsAafViewProps) {
  const [selectedFlowId, setSelectedFlowId] = React.useState(flows[0]?.id ?? "")
  const [selectedStepId, setSelectedStepId] = React.useState(
    flows[0]?.steps[0]?.id ?? ""
  )
  const [testingStepIdx, setTestingStepIdx] = React.useState<number | null>(
    null
  )
  const [passedStepIds, setPassedStepIds] = React.useState<string[]>([])
  const seqRef = React.useRef(1)
  const timersRef = React.useRef<number[]>([])

  React.useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const activeFlow = flows.find((f) => f.id === selectedFlowId) ?? flows[0]
  const activeStep =
    activeFlow?.steps.find((s) => s.id === selectedStepId) ??
    activeFlow?.steps[0]

  function handleSelectFlow(flow: ActionFlowDefinition) {
    setSelectedFlowId(flow.id)
    setSelectedStepId(flow.steps[0]?.id ?? "")
    setTestingStepIdx(null)
    setPassedStepIds([])
  }

  function handleCreateFlow() {
    const seq = seqRef.current++
    const newId = `aaf-custom-${seq}`
    const newFlow: ActionFlowDefinition = {
      id: newId,
      name: `New Action Flow ${seq}`,
      agent: "IT Support Assistant",
      status: "Draft",
      runs7d: 0,
      successRate: 0,
      avgDuration: "—",
      description: "Custom multi-step employee support automation.",
      steps: [
        {
          id: `${newId}-s1`,
          type: "trigger",
          title: "Employee support request detected",
          connector: "Slack / Microsoft Teams",
          summary: "Starts when employee asks for assistance",
          configDetail: "Channel scope: #ask-it, Teams Help Desk",
        },
        {
          id: `${newId}-s2`,
          type: "action",
          title: "Create Jira Service ticket",
          connector: "Jira Service Management",
          summary: "Logs structured ticket and notifies assignee",
          configDetail: "Project: IT · Priority: Normal",
        },
      ],
    }

    onFlowsChange((prev) => [newFlow, ...prev])
    setSelectedFlowId(newId)
    setSelectedStepId(newFlow.steps[0].id)
    setPassedStepIds([])
    toast.success(`Created "${newFlow.name}"`)
  }

  function handleUpdateStep(stepId: string, updates: Partial<ActionFlowStep>) {
    if (!activeFlow) return
    onFlowsChange((prev) =>
      prev.map((flow) => {
        if (flow.id !== activeFlow.id) return flow
        return {
          ...flow,
          steps: flow.steps.map((step) =>
            step.id === stepId ? { ...step, ...updates } : step
          ),
        }
      })
    )
  }

  function handleAddStep() {
    if (!activeFlow) return
    const seq = seqRef.current++
    const newStep: ActionFlowStep = {
      id: `${activeFlow.id}-added-${seq}`,
      type: "approval",
      title: "Manager approval check",
      connector: "Slack & Teams Adaptive Card",
      summary: "Requests sign-off before executing system change",
      configDetail: "Approver: Direct manager · Timeout: 24h",
    }

    onFlowsChange((prev) =>
      prev.map((flow) =>
        flow.id === activeFlow.id
          ? { ...flow, steps: [...flow.steps, newStep] }
          : flow
      )
    )
    setSelectedStepId(newStep.id)
  }

  function handleRemoveStep(stepId: string) {
    if (!activeFlow || activeFlow.steps.length <= 1) return
    const remaining = activeFlow.steps.filter((s) => s.id !== stepId)
    onFlowsChange((prev) =>
      prev.map((flow) =>
        flow.id === activeFlow.id ? { ...flow, steps: remaining } : flow
      )
    )
    if (selectedStepId === stepId) {
      setSelectedStepId(remaining[0]?.id ?? "")
    }
  }

  function handleTestFlow() {
    if (!activeFlow || testingStepIdx !== null) return
    setPassedStepIds([])
    setTestingStepIdx(0)

    const steps = activeFlow.steps
    steps.forEach((step, index) => {
      const timerId = window.setTimeout(
        () => {
          setPassedStepIds((prev) => [...prev, step.id])
          if (index + 1 < steps.length) {
            setTestingStepIdx(index + 1)
          } else {
            setTestingStepIdx(null)
            toast.success(
              `"${activeFlow.name}" completed all ${steps.length} steps`
            )
          }
        },
        (index + 1) * 450
      )
      timersRef.current.push(timerId)
    })
  }

  function handlePublishCurrentFlow() {
    if (!activeFlow) return
    onFlowsChange((prev) =>
      prev.map((flow) =>
        flow.id === activeFlow.id
          ? {
              ...flow,
              status: "Published",
              successRate: flow.successRate || 97,
              avgDuration: flow.avgDuration === "—" ? "1.9s" : flow.avgDuration,
            }
          : flow
      )
    )
    onPublishFlow(activeFlow.name)
  }

  if (!activeFlow) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-text-primary">
            Advanced Action Flows
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Design no-code approvals, data collection, and system integrations
            executed by AI agents.
          </p>
        </div>
        <Button
          type="button"
          onClick={handleCreateFlow}
          className="h-9 self-start bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover"
        >
          <Plus className="size-4" />
          Create Action Flow
        </Button>
      </div>

      {/* Three-Pane AAF Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left: Flows Library */}
        <aside className="rounded-xl border border-border bg-card shadow-card lg:col-span-4">
          <div className="border-b border-border px-4 py-3.5">
            <h3 className="text-sm font-semibold text-text-primary">
              Action flow library
            </h3>
            <p className="mt-0.5 text-xs text-text-tertiary">
              {flows.length} configured workflows
            </p>
          </div>

          <div className="divide-y divide-border">
            {flows.map((flow) => {
              const isSelected = flow.id === activeFlow.id
              return (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() => handleSelectFlow(flow)}
                  className={cn(
                    "flex w-full flex-col gap-1.5 px-4 py-3.5 text-left transition-colors",
                    isSelected
                      ? "bg-primary-subtle/45"
                      : "bg-card hover:bg-surface/60"
                  )}
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <span
                      className={cn(
                        "text-[13.5px] font-semibold",
                        isSelected ? "text-primary" : "text-text-primary"
                      )}
                    >
                      {flow.name}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
                        flow.status === "Published"
                          ? "border-status-active-border bg-status-active-bg text-status-active"
                          : "border-status-draft-border bg-status-draft-bg text-status-draft"
                      )}
                    >
                      {flow.status}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-xs text-text-secondary">
                    {flow.description}
                  </p>

                  <div className="mt-1 flex items-center justify-between text-[11px] text-text-tertiary">
                    <span>{flow.agent}</span>
                    <span className="tabular-nums">
                      {flow.steps.length} steps · {flow.runs7d} runs
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        {/* Center: Visual Step Pipeline */}
        <section
          aria-label="Action flow step builder"
          className="rounded-xl border border-border bg-card shadow-card lg:col-span-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-5 py-3.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-text-primary">
                  {activeFlow.name}
                </h3>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
                    activeFlow.status === "Published"
                      ? "border-status-active-border bg-status-active-bg text-status-active"
                      : "border-status-draft-border bg-status-draft-bg text-status-draft"
                  )}
                >
                  {activeFlow.status}
                </span>
              </div>
              <p className="text-[11px] text-text-tertiary">
                Assigned to {activeFlow.agent} · Avg execution{" "}
                {activeFlow.avgDuration}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={testingStepIdx !== null}
                onClick={handleTestFlow}
                className="h-8 border-border bg-card px-2.5 text-xs text-text-primary"
              >
                {testingStepIdx !== null ? (
                  <Loader2 className="size-3 animate-spin text-primary" />
                ) : (
                  <Play className="size-3 text-text-tertiary" />
                )}
                {testingStepIdx !== null ? "Testing..." : "Test Flow"}
              </Button>
              <Button
                type="button"
                size="xs"
                onClick={handlePublishCurrentFlow}
                className="h-8 bg-primary px-3 text-xs text-primary-foreground hover:bg-primary-hover"
              >
                <Check className="size-3" />
                Publish Flow
              </Button>
            </div>
          </div>

          <div className="bg-[radial-gradient(circle,#d4d8de_1px,transparent_1px)] [background-size:16px_16px] p-5">
            <div className="flex flex-col items-stretch">
              {activeFlow.steps.map((step, index) => {
                const meta = STEP_TYPE_META[step.type]
                const Icon = meta.icon
                const isSelected = activeStep?.id === step.id
                const isRunning = testingStepIdx === index
                const isPassed = passedStepIds.includes(step.id)

                return (
                  <React.Fragment key={step.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedStepId(step.id)}
                      className={cn(
                        "flex w-full items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors",
                        isSelected
                          ? "border-primary bg-card shadow-card ring-3 ring-primary/15"
                          : "border-border bg-card shadow-card hover:border-border-strong hover:shadow-card-hover"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-md border",
                            meta.chip
                          )}
                        >
                          <Icon className="size-4 stroke-[1.75]" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10.5px] font-semibold tracking-wide text-text-tertiary uppercase">
                              {index + 1}. {meta.label}
                            </span>
                            <span className="py-0.2 rounded border border-border bg-surface px-1.5 text-[10.5px] text-text-secondary">
                              {step.connector}
                            </span>
                          </div>
                          <div className="mt-1 text-[13px] font-semibold text-text-primary">
                            {step.title}
                          </div>
                          <p className="mt-0.5 text-xs text-text-secondary">
                            {step.summary}
                          </p>
                          {step.branchLabel && (
                            <div className="mt-1.5 inline-flex items-center gap-1 rounded border border-border bg-surface px-2 py-0.5 text-[11px] text-text-secondary">
                              <GitBranch className="size-3 text-primary" />
                              Branch: {step.branchLabel}
                            </div>
                          )}
                        </div>
                      </div>

                      {isRunning && (
                        <Loader2 className="mt-1 size-4 shrink-0 animate-spin text-primary" />
                      )}
                      {isPassed && !isRunning && (
                        <CheckCircle2 className="mt-1 size-4 shrink-0 text-status-active" />
                      )}
                    </button>

                    {index < activeFlow.steps.length - 1 && (
                      <div className="flex justify-center py-1">
                        <div className="h-4 w-px bg-border-strong" />
                      </div>
                    )}
                  </React.Fragment>
                )
              })}
            </div>

            <div className="mt-4 flex justify-center border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddStep}
                className="h-8 border-dashed border-border-strong bg-surface/50 px-3.5 text-xs text-text-primary hover:bg-surface"
              >
                <Plus className="size-3.5" />
                Add workflow step
              </Button>
            </div>
          </div>
        </section>

        {/* Right: Step Inspector */}
        <aside className="rounded-xl border border-border bg-card p-5 shadow-card lg:col-span-3">
          {activeStep ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-text-primary">
                    Step inspector
                  </h3>
                  <p className="text-[11px] text-text-tertiary">
                    Configure selected node behavior
                  </p>
                </div>
                {activeStep.type !== "trigger" &&
                  activeFlow.steps.length > 1 && (
                    <button
                      type="button"
                      aria-label="Delete step"
                      onClick={() => handleRemoveStep(activeStep.id)}
                      className="rounded p-1 text-text-tertiary hover:bg-status-failed-bg hover:text-status-failed"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="aaf-step-title"
                  className="text-xs font-medium text-text-primary"
                >
                  Step name
                </Label>
                <Input
                  id="aaf-step-title"
                  value={activeStep.title}
                  onChange={(e) =>
                    handleUpdateStep(activeStep.id, { title: e.target.value })
                  }
                  className="h-8.5 border-border bg-background text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="aaf-step-type"
                  className="text-xs font-medium text-text-primary"
                >
                  Step type
                </Label>
                <select
                  id="aaf-step-type"
                  value={activeStep.type}
                  onChange={(e) =>
                    handleUpdateStep(activeStep.id, {
                      type: e.target.value as ActionFlowStepType,
                    })
                  }
                  className="wm-select h-8.5 w-full rounded-md border border-border bg-background px-2.5 text-xs text-text-primary shadow-xs outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
                >
                  {(Object.keys(STEP_TYPE_META) as ActionFlowStepType[]).map(
                    (key) => (
                      <option key={key} value={key}>
                        {STEP_TYPE_META[key].label}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="aaf-step-connector"
                  className="text-xs font-medium text-text-primary"
                >
                  Connector / System
                </Label>
                <select
                  id="aaf-step-connector"
                  value={activeStep.connector}
                  onChange={(e) =>
                    handleUpdateStep(activeStep.id, {
                      connector: e.target.value,
                    })
                  }
                  className="wm-select h-8.5 w-full rounded-md border border-border bg-background px-2.5 text-xs text-text-primary shadow-xs outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
                >
                  {CONNECTOR_OPTIONS.map((conn) => (
                    <option key={conn} value={conn}>
                      {conn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="aaf-step-config"
                  className="text-xs font-medium text-text-primary"
                >
                  Execution rule / payload
                </Label>
                <Textarea
                  id="aaf-step-config"
                  rows={3}
                  value={activeStep.configDetail}
                  onChange={(e) =>
                    handleUpdateStep(activeStep.id, {
                      configDetail: e.target.value,
                    })
                  }
                  className="border-border bg-background font-mono text-[11.5px] leading-relaxed"
                />
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-text-tertiary">
              Select any step in the pipeline to inspect its configuration.
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

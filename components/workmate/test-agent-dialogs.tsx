"use client"

import * as React from "react"
import { AlertCircle, CheckCircle2, Clock } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { TestScenario } from "@/lib/workmate-data"

interface CreateCustomTestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateTest: (title: string, prompt: string) => void
}

export function CreateCustomTestDialog({
  open,
  onOpenChange,
  onCreateTest,
}: CreateCustomTestDialogProps) {
  const [title, setTitle] = React.useState("")
  const [prompt, setPrompt] = React.useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !prompt.trim()) return
    onCreateTest(title.trim(), prompt.trim())
    setTitle("")
    setPrompt("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-border bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-text-primary">
            Create custom test
          </DialogTitle>
          <DialogDescription className="text-xs text-text-secondary">
            Add an employee question to verify how your AI agent handles edge
            cases.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="custom-test-title"
              className="text-xs font-medium text-text-primary"
            >
              Test case name
            </Label>
            <Input
              id="custom-test-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. VPN certificate renewal"
              required
              className="h-9 border-border bg-background text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="custom-test-prompt"
              className="text-xs font-medium text-text-primary"
            >
              Employee message
            </Label>
            <Textarea
              id="custom-test-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. My Cisco AnyConnect VPN certificate expired today. How do I renew it?"
              required
              className="border-border bg-background text-sm"
            />
          </div>

          <DialogFooter className="border-t border-border bg-surface/60">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              Add &amp; run test
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface ExecutionDetailsDialogProps {
  scenario: TestScenario | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ExecutionDetailsDialog({
  scenario,
  open,
  onOpenChange,
}: ExecutionDetailsDialogProps) {
  if (!scenario) return null

  const totalMs = scenario.executionTrace.reduce(
    (sum, item) => sum + item.durationMs,
    0
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-border bg-card sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-text-primary">
            Execution details — {scenario.title}
          </DialogTitle>
          <DialogDescription className="text-xs text-text-secondary">
            Step-by-step evaluation trace, knowledge retrieval, and guardrail
            checks.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-surface p-3 text-xs">
            <div>
              <div className="text-text-tertiary">Total latency</div>
              <div className="mt-0.5 font-semibold text-text-primary tabular-nums">
                {(totalMs / 1000).toFixed(2)}s
              </div>
            </div>
            <div>
              <div className="text-text-tertiary">Knowledge source</div>
              <div className="mt-0.5 truncate font-medium text-text-primary">
                {scenario.evaluation.knowledgeSourceUsed}
              </div>
            </div>
            <div>
              <div className="text-text-tertiary">Permission check</div>
              <div className="mt-0.5 font-medium text-status-active">
                {scenario.evaluation.permissionCheck}
              </div>
            </div>
          </div>

          <ul className="divide-y divide-border rounded-lg border border-border">
            {scenario.executionTrace.map((trace) => (
              <li
                key={trace.step}
                className="flex items-start justify-between gap-3 px-4 py-3 text-xs"
              >
                <div className="flex items-start gap-2.5">
                  {trace.status === "Passed" ? (
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-status-active" />
                  ) : (
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-status-failed" />
                  )}
                  <div>
                    <div className="font-medium text-text-primary">
                      {trace.step}
                    </div>
                    <p className="mt-0.5 text-text-secondary">{trace.detail}</p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-text-tertiary tabular-nums">
                  <Clock className="size-3" />
                  {trace.durationMs}ms
                </span>
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter className="border-t border-border bg-surface/60">
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

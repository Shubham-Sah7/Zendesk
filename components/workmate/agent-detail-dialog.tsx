"use client"

import * as React from "react"
import { BookOpen, Clock, GitBranch, MessageSquare } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { AIAgent } from "@/lib/workmate-data"
import { AgentAvatar } from "./agent-avatar"
import { AgentStatusBadge } from "./agent-card"

interface AgentDetailDialogProps {
  agent: AIAgent | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onToggleStatus: (agentId: string) => void
}

export function AgentDetailDialog({
  agent,
  open,
  onOpenChange,
  onToggleStatus,
}: AgentDetailDialogProps) {
  if (!agent) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-border bg-card sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between pr-6">
            <div className="flex items-center gap-3">
              <AgentAvatar
                avatarId={agent.avatarId ?? "core-charcoal"}
                size="md"
              />
              <div>
                <DialogTitle className="text-base font-semibold text-text-primary">
                  {agent.name}
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-xs text-text-tertiary">
                  {agent.domain}
                </DialogDescription>
              </div>
            </div>
            <AgentStatusBadge status={agent.status} />
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-[13px] leading-relaxed text-text-secondary">
            {agent.description}
          </p>

          <div className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-surface p-3.5">
            <div>
              <div className="flex items-center gap-1 text-[11px] text-text-tertiary">
                <MessageSquare className="size-3" />
                Conversations
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-text-primary tabular-nums">
                {agent.conversations.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-text-tertiary">
                Resolution rate
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-text-primary tabular-nums">
                {agent.resolutionRate}%
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-[11px] text-text-tertiary">
                <Clock className="size-3" />
                Last activity
              </div>
              <div className="mt-1 text-sm font-medium text-text-primary">
                {agent.lastActivity}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-text-primary">
              <BookOpen className="size-3.5 text-text-tertiary" />
              Connected knowledge sources
            </div>
            <div className="flex flex-wrap gap-1.5">
              {agent.knowledgeSources.map((source) => (
                <span
                  key={source}
                  className="rounded-md border border-border bg-surface px-2 py-1 text-xs text-text-secondary"
                >
                  {source}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-text-primary">
              <GitBranch className="size-3.5 text-text-tertiary" />
              Automated workflows
            </div>
            <div className="flex flex-wrap gap-1.5">
              {agent.workflows.map((wf) => (
                <span
                  key={wf}
                  className="rounded-md border border-border bg-background px-2 py-1 text-xs text-text-secondary"
                >
                  {wf}
                </span>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="border-t border-border bg-surface/60">
          <Button
            type="button"
            variant="outline"
            onClick={() => onToggleStatus(agent.id)}
          >
            {agent.status === "Active" ? "Move to Draft" : "Publish Agent"}
          </Button>
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

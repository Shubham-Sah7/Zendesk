"use client"

import * as React from "react"
import { ArrowUpRight, Clock, MessageSquare } from "lucide-react"

import { cn } from "@/lib/utils"
import type { AIAgent } from "@/lib/workmate-data"
import { AgentAvatar } from "./agent-avatar"

interface AgentStatusBadgeProps {
  status: AIAgent["status"]
}

export function AgentStatusBadge({ status }: AgentStatusBadgeProps) {
  const isActive = status === "Active"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11.5px] font-medium",
        isActive
          ? "border-status-active-border bg-status-active-bg text-status-active"
          : "border-status-draft-border bg-status-draft-bg text-status-draft"
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          isActive ? "bg-status-active" : "bg-status-draft"
        )}
      />
      {status}
    </span>
  )
}

interface AgentCardProps {
  agent: AIAgent
  onSelect: (agent: AIAgent) => void
}

export function AgentCard({ agent, onSelect }: AgentCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(agent)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(agent)
        }
      }}
      className="group flex cursor-pointer flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-card transition-colors outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AgentAvatar
              avatarId={agent.avatarId ?? "core-charcoal"}
              size="md"
            />
            <div>
              <h3 className="text-[14px] leading-snug font-semibold text-text-primary group-hover:text-primary">
                {agent.name}
              </h3>
              <p className="text-xs text-text-tertiary">{agent.domain}</p>
            </div>
          </div>
          <AgentStatusBadge status={agent.status} />
        </div>

        <p className="mt-3 line-clamp-2 text-[12.5px] leading-relaxed text-text-secondary">
          {agent.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-text-secondary">
            <MessageSquare className="size-3.5 text-text-tertiary" />
            <span className="font-medium text-text-primary tabular-nums">
              {agent.conversations.toLocaleString()}
            </span>
            <span className="text-text-tertiary">conversations</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-text-tertiary">
          <Clock className="size-3" />
          <span>{agent.lastActivity}</span>
          <ArrowUpRight className="ml-0.5 size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
    </div>
  )
}

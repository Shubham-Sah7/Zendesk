"use client"

import * as React from "react"
import Image from "next/image"
import {
  BarChart3,
  Blocks,
  BookOpen,
  Cpu,
  GitBranch,
  LayoutDashboard,
  MessageSquare,
  Settings,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  NAV_ITEMS,
  type NavSectionId,
  type WorkspaceViewId,
} from "@/lib/workmate-data"

const NAV_ICONS: Record<
  NavSectionId,
  React.ComponentType<{ className?: string }>
> = {
  overview: LayoutDashboard,
  "ai-agents": Cpu,
  "knowledge-sources": BookOpen,
  workflows: GitBranch,
  integrations: Blocks,
  conversations: MessageSquare,
  analytics: BarChart3,
  settings: Settings,
}

interface SidebarNavProps {
  activeSection: WorkspaceViewId
  onSelectSection: (section: NavSectionId) => void
  activeAgentCount: number
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

export function SidebarNav({
  activeSection,
  onSelectSection,
  activeAgentCount,
  mobileOpen = false,
  onCloseMobile,
}: SidebarNavProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 shrink-0 items-center justify-center rounded-md border border-border bg-white px-2 py-1">
            <Image
              src="/zendesk-logo.png"
              alt="Zendesk"
              width={180}
              height={148}
              priority
              className="h-8 w-auto object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[14px] leading-tight font-semibold tracking-[-0.015em] text-text-primary">
              WorkMate AI
            </span>
            <span className="text-[11px] leading-tight text-text-tertiary">
              Employee Service
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Main Navigation"
        className="flex-1 space-y-0.5 px-3 py-4"
      >
        <div className="px-2.5 pb-2 text-[11px] font-medium tracking-wider text-text-tertiary uppercase">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.id]
          const isActive =
            activeSection === item.id ||
            (item.id === "ai-agents" &&
              (activeSection === "create-agent" ||
                activeSection === "agent-instructions" ||
                activeSection === "test-agent" ||
                activeSection === "deploy-channels"))

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id)
                onCloseMobile?.()
              }}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex w-full items-center justify-between rounded-md px-2.5 py-2 text-[13.5px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-primary-subtle text-primary-subtle-foreground"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    "size-4 shrink-0 stroke-[1.75]",
                    isActive
                      ? "text-primary"
                      : "text-text-tertiary group-hover:text-text-secondary"
                  )}
                />
                <span>{item.label}</span>
              </span>
              {item.id === "ai-agents" && (
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "bg-secondary text-text-tertiary"
                  )}
                >
                  {activeAgentCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Subtle Workspace Status Footer */}
      <div className="border-t border-sidebar-border p-4">
        <div className="rounded-md border border-border bg-card px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-primary">
              Support Engine
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-status-active">
              <span className="size-1.5 rounded-full bg-status-active" />
              Operational
            </span>
          </div>
          <p className="mt-1 text-[11px] text-text-tertiary">
            Slack, Teams, Okta &amp; Workday synced
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Fixed Rail */}
      <aside className="hidden w-60 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/25"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-64 border-r border-sidebar-border bg-sidebar">
            {navContent}
          </aside>
        </div>
      )}
    </>
  )
}

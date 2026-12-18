"use client"

import * as React from "react"
import {
  Bell,
  Check,
  ChevronDown,
  Cpu,
  FileText,
  GitBranch,
  Menu,
  Search,
  Settings,
  User,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import type {
  AIAgent,
  NavSectionId,
  NotificationItem,
} from "@/lib/workmate-data"
import { KNOWLEDGE_SOURCES, WORKFLOWS } from "@/lib/workmate-data"

interface TopHeaderProps {
  title: string
  agents: AIAgent[]
  notifications: NotificationItem[]
  onMarkAllRead: () => void
  onNavigate: (section: NavSectionId) => void
  onSelectAgent: (agent: AIAgent) => void
  onOpenMobileNav: () => void
}

export function TopHeader({
  title,
  agents,
  notifications,
  onMarkAllRead,
  onNavigate,
  onSelectAgent,
  onOpenMobileNav,
}: TopHeaderProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [searchFocused, setSearchFocused] = React.useState(false)
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  const unreadCount = notifications.filter((n) => n.unread).length

  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
      if (
        e.key === "Escape" &&
        document.activeElement === searchInputRef.current
      ) {
        setSearchFocused(false)
        searchInputRef.current?.blur()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const trimmedQuery = searchQuery.trim().toLowerCase()
  const matchingAgents = trimmedQuery
    ? agents.filter(
        (a) =>
          a.name.toLowerCase().includes(trimmedQuery) ||
          a.domain.toLowerCase().includes(trimmedQuery)
      )
    : []
  const matchingSources = trimmedQuery
    ? KNOWLEDGE_SOURCES.filter((k) =>
        k.name.toLowerCase().includes(trimmedQuery)
      )
    : []
  const matchingWorkflows = trimmedQuery
    ? WORKFLOWS.filter((w) => w.name.toLowerCase().includes(trimmedQuery))
    : []

  const hasResults =
    matchingAgents.length > 0 ||
    matchingSources.length > 0 ||
    matchingWorkflows.length > 0

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-border bg-canvas px-6 lg:px-8">
      {/* Left: Mobile Trigger + Page Title */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
        >
          <Menu className="size-4" />
        </Button>
        <h1 className="text-[18px] font-semibold tracking-[-0.015em] text-text-primary">
          {title}
        </h1>
      </div>

      {/* Right: Search, Notifications, User Profile */}
      <div className="flex items-center gap-2.5">
        {/* Search Input with Quick Results */}
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-tertiary" />
          <Input
            ref={searchInputRef}
            type="text"
            role="searchbox"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => {
              // Small delay lets click handlers on search results fire before closing
              setTimeout(() => setSearchFocused(false), 150)
            }}
            placeholder="Search agents, docs, workflows..."
            aria-label="Search workspace"
            className="h-8.5 w-64 rounded-md border-border bg-surface pr-12 pl-8 text-[13px] text-text-primary placeholder:text-text-tertiary focus-visible:border-primary focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-primary/15 md:w-72"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-text-tertiary">
            ⌘K
          </kbd>

          {searchFocused && trimmedQuery.length > 0 && (
            <div className="absolute top-full right-0 z-50 mt-1.5 w-80 rounded-lg border border-border bg-popover p-1.5 shadow-sm">
              {!hasResults ? (
                <div className="px-3 py-4 text-center text-xs text-text-tertiary">
                  No matches for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="space-y-2">
                  {matchingAgents.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[11px] font-medium text-text-tertiary">
                        AI Agents
                      </div>
                      {matchingAgents.map((agent) => (
                        <button
                          key={agent.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            onSelectAgent(agent)
                            setSearchQuery("")
                            setSearchFocused(false)
                          }}
                          className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-surface-hover"
                        >
                          <span className="flex items-center gap-2 font-medium text-text-primary">
                            <Cpu className="size-3.5 text-text-tertiary" />
                            {agent.name}
                          </span>
                          <span className="text-[11px] text-text-tertiary">
                            {agent.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {matchingSources.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[11px] font-medium text-text-tertiary">
                        Knowledge Sources
                      </div>
                      {matchingSources.map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            onNavigate("knowledge-sources")
                            setSearchQuery("")
                            setSearchFocused(false)
                          }}
                          className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-surface-hover"
                        >
                          <span className="flex items-center gap-2 font-medium text-text-primary">
                            <FileText className="size-3.5 text-text-tertiary" />
                            {src.name}
                          </span>
                          <span className="text-[11px] text-text-tertiary">
                            {src.documents} docs
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {matchingWorkflows.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[11px] font-medium text-text-tertiary">
                        Workflows
                      </div>
                      {matchingWorkflows.map((wf) => (
                        <button
                          key={wf.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            onNavigate("workflows")
                            setSearchQuery("")
                            setSearchFocused(false)
                          }}
                          className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-surface-hover"
                        >
                          <span className="flex items-center gap-2 font-medium text-text-primary">
                            <GitBranch className="size-3.5 text-text-tertiary" />
                            {wf.name}
                          </span>
                          <span className="text-[11px] text-text-tertiary">
                            {wf.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="relative size-8.5 rounded-md border-border bg-background text-text-secondary hover:bg-surface hover:text-text-primary"
              aria-label="Notifications"
            >
              <Bell className="size-4 stroke-[1.75]" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-primary" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-80 border border-border p-0 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
              <span className="text-xs font-semibold text-text-primary">
                Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                >
                  <Check className="size-3" />
                  Mark all read
                </button>
              )}
            </div>
            <div className="divide-y divide-border">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "px-3.5 py-2.5",
                    item.unread ? "bg-primary-subtle/40" : "bg-background"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium text-text-primary">
                      {item.title}
                    </p>
                    <span className="shrink-0 text-[11px] text-text-tertiary">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-text-secondary">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-md border border-transparent py-1 pr-1.5 pl-1 transition-colors outline-none hover:border-border hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Avatar className="size-7">
                <AvatarFallback className="bg-secondary text-[11px] font-semibold text-text-primary">
                  AM
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left md:block">
                <div className="text-[12.5px] leading-none font-medium text-text-primary">
                  Alex Morgan
                </div>
                <div className="mt-0.5 text-[11px] leading-none text-text-tertiary">
                  Admin
                </div>
              </div>
              <ChevronDown className="size-3.5 text-text-tertiary" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-52 border border-border shadow-sm"
          >
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="text-xs font-medium text-text-primary">
                  Alex Morgan
                </p>
                <p className="text-[11px] text-text-tertiary">
                  alex.morgan@acmecorp.com
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onNavigate("settings")}
              className="text-xs"
            >
              <User className="size-3.5 text-text-tertiary" />
              Profile &amp; Workspace
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onNavigate("settings")}
              className="text-xs"
            >
              <Settings className="size-3.5 text-text-tertiary" />
              Admin Settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

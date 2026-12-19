"use client"

import * as React from "react"
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  LayoutDashboard,
  LayoutPanelTop,
  MessageSquare,
  Plus,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"
import {
  AGENT_CAPABILITIES,
  AGENT_PURPOSES,
  DEFAULT_AGENT_INSTRUCTIONS,
  DEFAULT_CHANNEL_DEPLOYMENT,
  INITIAL_ACTION_FLOWS,
  INITIAL_ACTIVITIES,
  INITIAL_AGENTS,
  INITIAL_CONNECTED_SOURCES,
  INITIAL_NOTIFICATIONS,
  NAV_ITEMS,
  USAGE_ANALYTICS_7D,
  type ActionFlowDefinition,
  type ActivityEvent,
  type AgentInstructionsConfig,
  type AIAgent,
  type ChannelDeploymentConfig,
  type ConnectedKnowledgeSource,
  type KnowledgePermissionMode,
  type NavSectionId,
  type NotificationItem,
  type StarterAgentTemplate,
  type WorkspaceViewId,
} from "@/lib/workmate-data"
import { AgentCard } from "./agent-card"
import { AgentDetailDialog } from "./agent-detail-dialog"
import { AgentInstructionsView } from "./agent-instructions-view"
import { CreateAgentView, type AgentDraftConfig } from "./create-agent-view"
import { DeployChannelsView } from "./deploy-channels-view"
import { KnowledgeSourcesView } from "./knowledge-sources-view"
import { KpiCard } from "./kpi-card"
import { OnboardingView, type OnboardingResult } from "./onboarding-view"
import { OverviewCommandCenter } from "./overview-command-center"
import { RecentActivity } from "./recent-activity"
import { SecondaryView } from "./secondary-views"
import { SidebarNav } from "./sidebar-nav"
import { TestAgentView } from "./test-agent-view"
import { TopHeader } from "./top-header"
import {
  TrialOnboardingPanel,
  type TrialChecklistStatus,
} from "./trial-onboarding-panel"
import { UsageAnalyticsChart } from "./usage-analytics-chart"
import { WorkflowsAafView } from "./workflows-aaf-view"

interface DashboardShellProps {
  initialSection?: WorkspaceViewId
  initialOverviewLayout?: OverviewLayout
}

type OverviewLayout = "classic" | "command"

const DEFAULT_DRAFT_CONFIG: AgentDraftConfig = {
  purposeId: AGENT_PURPOSES[0].id,
  name: AGENT_PURPOSES[0].defaultName,
  description: AGENT_PURPOSES[0].defaultDescription,
  avatarId: AGENT_PURPOSES[0].defaultAvatarId,
  selectedCapabilities: AGENT_CAPABILITIES.filter((c) => c.defaultEnabled).map(
    (c) => c.id
  ),
}

export function DashboardShell({
  initialSection = "overview",
  initialOverviewLayout = "classic",
}: DashboardShellProps) {
  const [overviewLayout, setOverviewLayout] = React.useState<OverviewLayout>(
    initialOverviewLayout
  )
  const [activeSection, setActiveSection] =
    React.useState<WorkspaceViewId>(initialSection)
  const [overviewMode, setOverviewMode] = React.useState<"active" | "trial">(
    "active"
  )
  const [returnSection, setReturnSection] =
    React.useState<NavSectionId>("overview")
  const [agents, setAgents] = React.useState<AIAgent[]>(INITIAL_AGENTS)
  const [activities, setActivities] =
    React.useState<ActivityEvent[]>(INITIAL_ACTIVITIES)
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  )
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false)
  const [selectedAgentId, setSelectedAgentId] = React.useState<string | null>(
    null
  )
  const [wizardAgentId, setWizardAgentId] = React.useState<string | null>(null)
  const nextIdRef = React.useRef(1)

  // Guided agent creation wizard state shared across Create -> Knowledge -> Instructions -> Test -> Deploy
  const [agentDraft, setAgentDraft] =
    React.useState<AgentDraftConfig>(DEFAULT_DRAFT_CONFIG)
  const [knowledgeSources, setKnowledgeSources] = React.useState<
    ConnectedKnowledgeSource[]
  >(INITIAL_CONNECTED_SOURCES)
  const [permissionMode, setPermissionMode] =
    React.useState<KnowledgePermissionMode>("all")
  const [allowedSourceIds, setAllowedSourceIds] = React.useState<string[]>(
    INITIAL_CONNECTED_SOURCES.map((s) => s.id)
  )
  const [instructionsConfig, setInstructionsConfig] =
    React.useState<AgentInstructionsConfig>(DEFAULT_AGENT_INSTRUCTIONS)
  const [channelDeployment, setChannelDeployment] =
    React.useState<ChannelDeploymentConfig>(DEFAULT_CHANNEL_DEPLOYMENT)
  const [actionFlows, setActionFlows] =
    React.useState<ActionFlowDefinition[]>(INITIAL_ACTION_FLOWS)

  // PLG Trial onboarding progress tracking
  const [trialChecklist, setTrialChecklist] =
    React.useState<TrialChecklistStatus>({
      agentCreated: false,
      knowledgeConnected: true,
      actionFlowConfigured: false,
      agentValidated: false,
      channelDeployed: false,
    })

  const activeAgentsCount = agents.filter((a) => a.status === "Active").length
  const draftAgentsCount = agents.filter((a) => a.status === "Draft").length
  const totalConversations = agents.reduce((sum, a) => sum + a.conversations, 0)

  const featuredAgents = React.useMemo(() => {
    const featured = agents.filter((a) => a.featuredOnOverview)
    return (featured.length >= 3 ? featured : agents).slice(0, 3)
  }, [agents])

  const selectedAgent =
    agents.find((agent) => agent.id === selectedAgentId) ?? null

  const topHeaderTitle =
    activeSection === "create-agent" ||
    activeSection === "agent-instructions" ||
    activeSection === "test-agent" ||
    activeSection === "deploy-channels"
      ? "AI Agents"
      : (NAV_ITEMS.find((item) => item.id === activeSection)?.label ??
        "Overview")

  const currentPurpose =
    AGENT_PURPOSES.find((p) => p.id === agentDraft.purposeId) ??
    AGENT_PURPOSES[0]

  const effectiveSourceNames = React.useMemo(() => {
    const activeList =
      permissionMode === "all"
        ? knowledgeSources
        : knowledgeSources.filter((s) => allowedSourceIds.includes(s.id))
    return activeList.map((s) => s.name)
  }, [knowledgeSources, permissionMode, allowedSourceIds])

  function openCreateAgentFlow(from: NavSectionId) {
    setReturnSection(from)
    setWizardAgentId(null)
    setAgentDraft(DEFAULT_DRAFT_CONFIG)
    setActiveSection("create-agent")
  }

  function handleLaunchTemplate(template: StarterAgentTemplate) {
    setReturnSection("overview")
    setWizardAgentId(null)
    setAgentDraft({
      purposeId: template.purposeId,
      name: template.name,
      description: template.description,
      avatarId: template.avatarId,
      selectedCapabilities: template.capabilities,
    })
    setActiveSection("create-agent")
    toast.success(`Loaded "${template.name}" starter template`)
  }

  function persistConfiguredAgent(
    status: "Draft" | "Active",
    overrideAgent?: Omit<AIAgent, "id">,
    options?: { navigateToDeploy?: boolean; deployedChannels?: boolean }
  ) {
    const seq = nextIdRef.current++
    const resolvedId = wizardAgentId ?? `agent-custom-${seq}`
    const capLabels = AGENT_CAPABILITIES.filter((c) =>
      agentDraft.selectedCapabilities.includes(c.id)
    ).map((c) => c.label)

    const baseAgent: Omit<AIAgent, "id"> = overrideAgent ?? {
      name: agentDraft.name,
      status,
      conversations: 0,
      lastActivity: "Just now",
      domain: currentPurpose.domain,
      description: agentDraft.description,
      resolutionRate: status === "Active" ? 78 : 0,
      avgResponseSeconds: status === "Active" ? 11 : 0,
      knowledgeSources:
        effectiveSourceNames.length > 0
          ? effectiveSourceNames
          : currentPurpose.recommendedSources,
      workflows: agentDraft.selectedCapabilities.includes("cap-software-access")
        ? ["Okta Software Access Approval"]
        : ["Standard Support Triage"],
      featuredOnOverview: true,
      avatarId: agentDraft.avatarId,
      capabilities: capLabels,
    }

    const newAgent: AIAgent = {
      ...baseAgent,
      id: resolvedId,
      status,
    }

    setAgents((prev) => {
      const exists = prev.some((item) => item.id === resolvedId)
      if (exists) {
        return prev.map((item) => (item.id === resolvedId ? newAgent : item))
      }
      return [newAgent, ...prev]
    })
    setWizardAgentId(resolvedId)
    setActivities((prev) => [
      {
        id: `act-custom-${seq}`,
        title: options?.deployedChannels
          ? "AI agent deployed to channels."
          : "New AI agent created.",
        detail: options?.deployedChannels
          ? `${newAgent.name} went live across Slack & Microsoft Teams`
          : `${newAgent.name} ${
              status === "Draft"
                ? "saved in Draft mode"
                : "published and active"
            }`,
        timestamp: "Just now",
        category: "agent",
        actor: "Alex Morgan",
      },
      ...prev,
    ])

    setTrialChecklist((prev) => ({
      ...prev,
      agentCreated: true,
      agentValidated: status === "Active" ? true : prev.agentValidated,
      channelDeployed: options?.deployedChannels ? true : prev.channelDeployed,
    }))

    if (options?.navigateToDeploy) {
      toast.success(
        `${newAgent.name} validated — configure Slack & Teams channels`
      )
      setActiveSection("deploy-channels")
      return
    }

    toast.success(
      options?.deployedChannels
        ? `${newAgent.name} is live in Slack & Microsoft Teams`
        : status === "Draft"
          ? `${newAgent.name} saved as draft`
          : `${newAgent.name} published`
    )
    setActiveSection("ai-agents")
  }

  function handlePublishActionFlow(flowName: string) {
    const seq = nextIdRef.current++
    setActivities((prev) => [
      {
        id: `act-wf-${seq}`,
        title: "Workflow successfully published.",
        detail: `${flowName} is active for employee support`,
        timestamp: "Just now",
        category: "workflow",
        actor: "Alex Morgan",
      },
      ...prev,
    ])
    setTrialChecklist((prev) => ({ ...prev, actionFlowConfigured: true }))
    toast.success(`Action flow "${flowName}" published`)
  }

  function handleToggleAgentStatus(agentId: string) {
    let updatedName = ""
    let nextStatus: AIAgent["status"] = "Active"

    setAgents((prev) =>
      prev.map((agent) => {
        if (agent.id !== agentId) return agent
        nextStatus = agent.status === "Active" ? "Draft" : "Active"
        updatedName = agent.name
        return {
          ...agent,
          status: nextStatus,
          lastActivity: "Just now",
        }
      })
    )

    if (updatedName) {
      toast.success(`${updatedName} moved to ${nextStatus}`)
    }
  }

  function handleOnboardingComplete(result: OnboardingResult) {
    const id = `agent-onb-${Date.now()}`
    const existing = agents.find(
      (a) => a.name.toLowerCase() === result.agentName.toLowerCase()
    )
    if (existing) {
      // Same name as an agent we already have: activate it instead of duplicating.
      setAgents((prev) =>
        prev.map((a) =>
          a.id === existing.id
            ? {
                ...a,
                status: "Active",
                lastActivity: "Just now",
                knowledgeSources: Array.from(
                  new Set([...a.knowledgeSources, ...result.knowledge])
                ),
              }
            : a
        )
      )
    }
    setAgents((prev) =>
      existing
        ? prev
        : [
            {
              id,
              name: result.agentName,
              status: "Active",
              conversations: 0,
              lastActivity: "Just now",
              domain: result.template.domain,
              description: result.template.description,
              resolutionRate: 0,
              avgResponseSeconds: 0,
              knowledgeSources: result.knowledge,
              workflows: [],
              avatarId: result.template.avatarId,
              featuredOnOverview: true,
            },
            ...prev,
          ]
    )
    setActivities((prev) => [
      {
        id: `act-${id}`,
        title: "AI agent went live.",
        detail: `${result.agentName} deployed to ${result.channels
          .map((c) => c.channel)
          .join(", ")}`,
        timestamp: "Just now",
        category: "agent",
        actor: "Alex Morgan",
      },
      ...prev,
    ])
    setTrialChecklist({
      agentCreated: true,
      knowledgeConnected: true,
      actionFlowConfigured: trialChecklist.actionFlowConfigured,
      agentValidated: true,
      channelDeployed: true,
    })
    toast.success(`${result.agentName} is live`)
  }

  function handleMarkAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  return (
    <div className="flex min-h-screen bg-canvas text-foreground">
      <Toaster position="bottom-right" />

      <SidebarNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        activeAgentCount={activeAgentsCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-background">
        <TopHeader
          title={topHeaderTitle}
          agents={agents}
          notifications={notifications}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onNavigate={setActiveSection}
          onSelectAgent={(agent) => setSelectedAgentId(agent.id)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-6 py-6 lg:px-8">
          <div className="mx-auto max-w-[1280px]">
            {activeSection === "overview" ? (
              <div className="space-y-6">
                {/* Welcome Section */}
                <section
                  aria-label="Welcome"
                  className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-text-primary">
                      Good morning, Alex
                    </h2>
                    <p className="mt-1 text-sm text-text-secondary">
                      Here&apos;s what&apos;s happening with your employee
                      support today.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div
                      role="tablist"
                      aria-label="Workspace view mode"
                      className="inline-flex rounded-md border border-border bg-surface p-0.5"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={overviewMode === "active"}
                        onClick={() => setOverviewMode("active")}
                        className={cn(
                          "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                          overviewMode === "active"
                            ? "bg-card text-text-primary shadow-2xs"
                            : "text-text-tertiary hover:text-text-secondary"
                        )}
                      >
                        Active Workspace
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={false}
                        onClick={() => setActiveSection("setup")}
                        className={cn(
                          "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                          overviewMode === "trial"
                            ? "bg-card text-text-primary shadow-2xs"
                            : "text-text-tertiary hover:text-text-secondary"
                        )}
                      >
                        Setup guide
                      </button>
                    </div>

                    {overviewMode === "active" && (
                      <div
                        role="radiogroup"
                        aria-label="Dashboard layout"
                        className="inline-flex rounded-md border border-border bg-surface p-0.5"
                      >
                        {(
                          [
                            {
                              id: "classic",
                              label: "Layout A",
                              icon: LayoutDashboard,
                            },
                            {
                              id: "command",
                              label: "Layout B",
                              icon: LayoutPanelTop,
                            },
                          ] as const
                        ).map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            role="radio"
                            aria-checked={overviewLayout === option.id}
                            onClick={() => setOverviewLayout(option.id)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                              overviewLayout === option.id
                                ? "bg-card text-text-primary shadow-2xs"
                                : "text-text-tertiary hover:text-text-secondary"
                            )}
                          >
                            <option.icon className="size-3.5" />
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}

                    <Button
                      type="button"
                      onClick={() => openCreateAgentFlow("overview")}
                      className="h-9 shrink-0 rounded-md bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover"
                    >
                      <Plus className="size-4" />
                      Create AI Agent
                    </Button>
                  </div>
                </section>

                {overviewMode === "trial" ? (
                  <TrialOnboardingPanel
                    status={trialChecklist}
                    onNavigate={(view) => setActiveSection(view)}
                    onUseTemplate={handleLaunchTemplate}
                  />
                ) : overviewLayout === "command" ? (
                  <OverviewCommandCenter
                    agents={agents}
                    activities={activities}
                    usageData={USAGE_ANALYTICS_7D}
                    onSelectAgent={(agent) => setSelectedAgentId(agent.id)}
                    onNavigate={setActiveSection}
                  />
                ) : (
                  <>
                    {/* KPI Cards */}
                    <section
                      aria-label="Key metrics"
                      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
                    >
                      <KpiCard
                        label="Total conversations"
                        value={totalConversations.toLocaleString()}
                        delta="+12.4%"
                        deltaTone="positive"
                        meta="Last 7 days across Slack & Web"
                        icon={
                          <MessageSquare className="size-4 stroke-[1.75]" />
                        }
                      />
                      <KpiCard
                        label="AI resolution rate"
                        value="78%"
                        delta="+4.2%"
                        deltaTone="positive"
                        meta="Resolved without human escalation"
                        icon={<CheckCircle2 className="size-4 stroke-[1.75]" />}
                      />
                      <KpiCard
                        label="Active AI agents"
                        value={String(activeAgentsCount)}
                        delta={`${draftAgentsCount} draft`}
                        deltaTone="neutral"
                        meta="IT, HR, Onboarding & Payroll"
                        icon={<Cpu className="size-4 stroke-[1.75]" />}
                      />
                      <KpiCard
                        label="Average response time"
                        value="12 seconds"
                        delta="-3s"
                        deltaTone="positive"
                        meta="Median first response SLA"
                        icon={<Clock className="size-4 stroke-[1.75]" />}
                      />
                    </section>

                    {/* Usage Analytics & Recent Activity */}
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                      <div className="xl:col-span-8">
                        <UsageAnalyticsChart data={USAGE_ANALYTICS_7D} />
                      </div>
                      <div className="xl:col-span-4">
                        <RecentActivity
                          activities={activities}
                          onNavigate={setActiveSection}
                        />
                      </div>
                    </div>

                    {/* AI Agents Section */}
                    <section aria-label="AI Agents" className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
                            AI Agents
                          </h2>
                          <p className="mt-0.5 text-xs text-text-tertiary">
                            Active and draft agents managing internal employee
                            requests
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSection("ai-agents")}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          View all {agents.length} agents
                          <ArrowRight className="size-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {featuredAgents.map((agent) => (
                          <AgentCard
                            key={agent.id}
                            agent={agent}
                            onSelect={(selected) =>
                              setSelectedAgentId(selected.id)
                            }
                          />
                        ))}
                      </div>
                    </section>
                  </>
                )}
              </div>
            ) : activeSection === "setup" ? (
              <OnboardingView
                onComplete={handleOnboardingComplete}
                onExit={() => setActiveSection("overview")}
                onOpenWorkflows={() => setActiveSection("workflows")}
                onOpenIntegrations={() => setActiveSection("integrations")}
              />
            ) : activeSection === "create-agent" ? (
              <CreateAgentView
                initialDraft={agentDraft}
                onCancel={() => setActiveSection(returnSection)}
                onNavigateAgents={() => setActiveSection("ai-agents")}
                onSaveDraft={(agentPayload, draft) => {
                  setAgentDraft(draft)
                  persistConfiguredAgent("Draft", agentPayload)
                }}
                onContinueToKnowledge={(_agentPayload, draft) => {
                  setAgentDraft(draft)
                  setTrialChecklist((prev) => ({
                    ...prev,
                    agentCreated: true,
                  }))
                  setActiveSection("knowledge-sources")
                }}
              />
            ) : activeSection === "knowledge-sources" ? (
              <KnowledgeSourcesView
                agentName={agentDraft.name}
                agentStatus="Draft"
                sources={knowledgeSources}
                onSourcesChange={setKnowledgeSources}
                permissionMode={permissionMode}
                onPermissionModeChange={setPermissionMode}
                allowedSourceIds={allowedSourceIds}
                onAllowedSourceIdsChange={setAllowedSourceIds}
                onBack={() => setActiveSection("create-agent")}
                onNavigateAgents={() => setActiveSection("ai-agents")}
                onSaveDraft={() => persistConfiguredAgent("Draft")}
                onContinueToInstructions={() =>
                  setActiveSection("agent-instructions")
                }
              />
            ) : activeSection === "agent-instructions" ? (
              <AgentInstructionsView
                agentName={agentDraft.name}
                onAgentNameChange={(nextName) =>
                  setAgentDraft((prev) => ({ ...prev, name: nextName }))
                }
                agentAvatarId={agentDraft.avatarId}
                agentStatus="Draft"
                knowledgeSourceCount={effectiveSourceNames.length}
                sourceNames={effectiveSourceNames}
                config={instructionsConfig}
                onConfigChange={setInstructionsConfig}
                onBackToKnowledge={() => setActiveSection("knowledge-sources")}
                onNavigateCreateAgent={() => setActiveSection("create-agent")}
                onNavigateAgents={() => setActiveSection("ai-agents")}
                onSaveDraft={() => persistConfiguredAgent("Draft")}
                onContinueToTest={() => setActiveSection("test-agent")}
              />
            ) : activeSection === "test-agent" ? (
              <TestAgentView
                agentName={agentDraft.name}
                agentAvatarId={agentDraft.avatarId}
                instructionsConfig={instructionsConfig}
                sourceNames={effectiveSourceNames}
                onBackToInstructions={() =>
                  setActiveSection("agent-instructions")
                }
                onNavigateCreateAgent={() => setActiveSection("create-agent")}
                onNavigateAgents={() => setActiveSection("ai-agents")}
                onSaveDraft={() => persistConfiguredAgent("Draft")}
                onPublishAgent={() =>
                  persistConfiguredAgent("Active", undefined, {
                    navigateToDeploy: true,
                  })
                }
              />
            ) : activeSection === "deploy-channels" ? (
              <DeployChannelsView
                agentName={agentDraft.name}
                agentAvatarId={agentDraft.avatarId}
                config={channelDeployment}
                onConfigChange={setChannelDeployment}
                onBackToTest={() => setActiveSection("test-agent")}
                onNavigateCreateAgent={() => setActiveSection("create-agent")}
                onNavigateAgents={() => setActiveSection("ai-agents")}
                onSaveDraft={() => persistConfiguredAgent("Draft")}
                onDeployLive={() =>
                  persistConfiguredAgent("Active", undefined, {
                    deployedChannels: true,
                  })
                }
              />
            ) : activeSection === "workflows" ? (
              <WorkflowsAafView
                flows={actionFlows}
                onFlowsChange={setActionFlows}
                onPublishFlow={handlePublishActionFlow}
              />
            ) : (
              <SecondaryView
                section={activeSection}
                agents={agents}
                usageData={USAGE_ANALYTICS_7D}
                onSelectAgent={(selected) => setSelectedAgentId(selected.id)}
                onOpenCreateAgent={() => openCreateAgentFlow("ai-agents")}
                onOpenChannelDeployment={() =>
                  setActiveSection("deploy-channels")
                }
              />
            )}
          </div>
        </main>
      </div>

      <AgentDetailDialog
        agent={selectedAgent}
        open={Boolean(selectedAgent)}
        onOpenChange={(open) => {
          if (!open) setSelectedAgentId(null)
        }}
        onToggleStatus={handleToggleAgentStatus}
      />
    </div>
  )
}

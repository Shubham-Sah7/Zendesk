"use client"

import * as React from "react"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Database,
  FileText,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  INITIAL_CONNECTED_SOURCES,
  KNOWLEDGE_INTEGRATIONS,
  type ConnectedKnowledgeSource,
  type KnowledgeIntegrationOption,
  type KnowledgePermissionMode,
  type KnowledgeSyncStatus,
} from "@/lib/workmate-data"
import { ConnectSourceDialog } from "./connect-source-dialog"
import { IntegrationLogo } from "./integration-logo"
import { KpiCard } from "./kpi-card"
import { ManageSourceDialog } from "./manage-source-dialog"

interface KnowledgeSourcesViewProps {
  agentName?: string
  agentStatus?: "Draft" | "Active"
  sources?: ConnectedKnowledgeSource[]
  onSourcesChange?: React.Dispatch<
    React.SetStateAction<ConnectedKnowledgeSource[]>
  >
  permissionMode?: KnowledgePermissionMode
  onPermissionModeChange?: (mode: KnowledgePermissionMode) => void
  allowedSourceIds?: string[]
  onAllowedSourceIdsChange?: React.Dispatch<React.SetStateAction<string[]>>
  onBack: () => void
  onNavigateAgents: () => void
  onSaveDraft: () => void
  onContinueToInstructions: () => void
}

function SyncStatusBadge({ status }: { status: KnowledgeSyncStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium",
        status === "Synced" &&
          "border-status-active-border bg-status-active-bg text-status-active",
        status === "Syncing" &&
          "border-status-syncing-border bg-status-syncing-bg text-status-syncing",
        status === "Failed" &&
          "border-status-failed-border bg-status-failed-bg text-status-failed"
      )}
    >
      {status === "Synced" && (
        <span className="size-1.5 rounded-full bg-status-active" />
      )}
      {status === "Syncing" && <Loader2 className="size-3 animate-spin" />}
      {status === "Failed" && <AlertCircle className="size-3" />}
      {status}
    </span>
  )
}

export function KnowledgeSourcesView({
  agentName = "IT Support Assistant",
  agentStatus = "Draft",
  sources: controlledSources,
  onSourcesChange,
  permissionMode: controlledPermissionMode,
  onPermissionModeChange,
  allowedSourceIds: controlledAllowedIds,
  onAllowedSourceIdsChange,
  onBack,
  onNavigateAgents,
  onSaveDraft,
  onContinueToInstructions,
}: KnowledgeSourcesViewProps) {
  const [internalSources, setInternalSources] = React.useState<
    ConnectedKnowledgeSource[]
  >(INITIAL_CONNECTED_SOURCES)
  const [internalPermissionMode, setInternalPermissionMode] =
    React.useState<KnowledgePermissionMode>("all")
  const [internalAllowedIds, setInternalAllowedIds] = React.useState<string[]>(
    INITIAL_CONNECTED_SOURCES.map((s) => s.id)
  )

  const sources = controlledSources ?? internalSources
  const setSources = onSourcesChange ?? setInternalSources
  const permissionMode = controlledPermissionMode ?? internalPermissionMode
  const setPermissionMode = onPermissionModeChange ?? setInternalPermissionMode
  const allowedSourceIds = controlledAllowedIds ?? internalAllowedIds
  const setAllowedSourceIds = onAllowedSourceIdsChange ?? setInternalAllowedIds

  const [statusFilter, setStatusFilter] = React.useState<
    "All" | KnowledgeSyncStatus
  >("All")
  const [tableQuery, setTableQuery] = React.useState("")
  const [isRefreshingAll, setIsRefreshingAll] = React.useState(false)
  const [activeIntegration, setActiveIntegration] =
    React.useState<KnowledgeIntegrationOption | null>(null)
  const [managedSourceId, setManagedSourceId] = React.useState<string | null>(
    null
  )
  const [lastSyncedSummary, setLastSyncedSummary] =
    React.useState("10 minutes ago")
  const nextSourceSeqRef = React.useRef(1)
  const timersRef = React.useRef<number[]>([])

  React.useEffect(() => {
    const activeTimers = timersRef.current
    return () => {
      activeTimers.forEach((timerId) => window.clearTimeout(timerId))
    }
  }, [])

  const managedSource =
    sources.find((item) => item.id === managedSourceId) ?? null

  const totalDocuments = sources.reduce((sum, s) => sum + s.documents, 0)
  const syncedCount = sources.filter((s) => s.syncStatus === "Synced").length
  const syncingCount = sources.filter((s) => s.syncStatus === "Syncing").length
  const failedCount = sources.filter((s) => s.syncStatus === "Failed").length

  const filteredSources = sources.filter((source) => {
    const matchesStatus =
      statusFilter === "All" || source.syncStatus === statusFilter
    const q = tableQuery.trim().toLowerCase()
    const matchesQuery =
      !q ||
      source.name.toLowerCase().includes(q) ||
      source.type.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })

  function scheduleSyncCompletion(sourceId: string, shouldFail = false) {
    const timerId = window.setTimeout(() => {
      setSources((prev) =>
        prev.map((item) => {
          if (item.id !== sourceId) return item
          if (shouldFail) {
            return {
              ...item,
              syncStatus: "Failed",
              lastSynced: "Failed just now",
              errorMessage:
                "Could not fetch endpoint or permission verification failed.",
            }
          }
          return {
            ...item,
            syncStatus: "Synced",
            lastSynced: "Just now",
            errorMessage: undefined,
          }
        })
      )
      setLastSyncedSummary("Just now")
    }, 1500)

    timersRef.current.push(timerId)
  }

  function handleConnectSource(
    sourceData: Omit<ConnectedKnowledgeSource, "id">,
    simulateFailure = false
  ) {
    const id = `ks-added-${nextSourceSeqRef.current++}`
    const newSource: ConnectedKnowledgeSource = {
      ...sourceData,
      id,
    }
    setSources((prev) => [newSource, ...prev])
    setAllowedSourceIds((prev) => [...prev, id])
    toast.success(`Indexing ${newSource.name}...`)
    scheduleSyncCompletion(id, simulateFailure)
  }

  function handleResyncSource(sourceId: string) {
    setSources((prev) =>
      prev.map((item) =>
        item.id === sourceId
          ? { ...item, syncStatus: "Syncing", lastSynced: "Syncing now" }
          : item
      )
    )
    scheduleSyncCompletion(sourceId, false)
  }

  function handleSimulateFail(sourceId: string) {
    setSources((prev) =>
      prev.map((item) =>
        item.id === sourceId
          ? {
              ...item,
              syncStatus: "Failed",
              lastSynced: "Sync error",
              errorMessage:
                "Authorization scope expired. Reconnect or retry sync.",
            }
          : item
      )
    )
    toast.error("Source sync failed — retry available")
  }

  function handleRemoveSource(sourceId: string) {
    const removed = sources.find((item) => item.id === sourceId)
    if (!removed) return

    setSources((prev) => prev.filter((item) => item.id !== sourceId))
    setAllowedSourceIds((prev) => prev.filter((id) => id !== sourceId))

    toast(`Removed ${removed.name}`, {
      action: {
        label: "Undo",
        onClick: () => {
          setSources((prev) => [removed, ...prev])
          setAllowedSourceIds((prev) => [...prev, removed.id])
        },
      },
    })
  }

  function handleSyncAll() {
    if (sources.length === 0) return
    setIsRefreshingAll(true)
    setSources((prev) =>
      prev.map((item) => ({
        ...item,
        syncStatus: "Syncing",
        lastSynced: "Syncing now",
      }))
    )

    const timerId = window.setTimeout(() => {
      setSources((prev) =>
        prev.map((item) => ({
          ...item,
          syncStatus: "Synced",
          lastSynced: "Just now",
          errorMessage: undefined,
        }))
      )
      setIsRefreshingAll(false)
      setLastSyncedSummary("Just now")
      toast.success("All knowledge sources synced")
    }, 1400)

    timersRef.current.push(timerId)
  }

  function toggleAllowedSource(sourceId: string) {
    setAllowedSourceIds((prev) =>
      prev.includes(sourceId)
        ? prev.filter((id) => id !== sourceId)
        : [...prev, sourceId]
    )
  }

  function getIntegrationConnectionState(
    integration: KnowledgeIntegrationOption
  ): {
    label: "Connected" | "Syncing" | "Failed" | "Not connected" | "Ready"
    count: number
  } {
    const matching = sources.filter((s) => s.integrationId === integration.id)
    if (matching.length === 0) {
      return {
        label: integration.id === "upload-files" ? "Ready" : "Not connected",
        count: 0,
      }
    }
    if (matching.some((s) => s.syncStatus === "Failed")) {
      return { label: "Failed", count: matching.length }
    }
    if (matching.some((s) => s.syncStatus === "Syncing")) {
      return { label: "Syncing", count: matching.length }
    }
    return { label: "Connected", count: matching.length }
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
              onClick={onBack}
              className="transition-colors hover:text-text-primary"
            >
              {agentName}
            </button>
            <ChevronRight className="size-3.5 text-text-tertiary" />
            <span className="text-text-primary">Knowledge Sources</span>
          </nav>

          <h2 className="mt-2.5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-text-primary">
            Connect knowledge sources
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Give your AI agent access to company information so it can answer
            employee questions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start">
          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs">
            <span className="text-text-tertiary">Agent status:</span>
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

      {/* 2. Knowledge Source Overview */}
      <section
        aria-label="Knowledge source overview"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <KpiCard
          label="Connected sources"
          value={String(sources.length)}
          delta={
            failedCount > 0
              ? `${failedCount} failed`
              : syncingCount > 0
                ? `${syncingCount} syncing`
                : "Healthy"
          }
          deltaTone={
            failedCount === 0 && syncingCount === 0 ? "positive" : "neutral"
          }
          meta="Active company repositories & uploads"
          icon={<Database className="size-4 stroke-[1.75]" />}
        />
        <KpiCard
          label="Documents indexed"
          value={totalDocuments.toLocaleString()}
          delta={sources.length > 0 ? "Searchable" : "0 indexed"}
          deltaTone={sources.length > 0 ? "positive" : "neutral"}
          meta="Policies, runbooks & handbooks parsed"
          icon={<FileText className="size-4 stroke-[1.75]" />}
        />
        <KpiCard
          label="Last synced"
          value={lastSyncedSummary}
          delta={syncingCount > 0 ? "Updating" : "Auto-sync on"}
          deltaTone="neutral"
          meta="Incremental refresh every 15 minutes"
          icon={<Clock className="size-4 stroke-[1.75]" />}
        />
      </section>

      {/* 3. Add Knowledge Sources */}
      <section aria-labelledby="add-sources-heading" className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h3
              id="add-sources-heading"
              className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary"
            >
              Add knowledge sources
            </h3>
            <p className="mt-0.5 text-xs text-text-tertiary">
              Connect cloud repositories, import company URLs, or upload policy
              documents.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KNOWLEDGE_INTEGRATIONS.map((integration) => {
            const state = getIntegrationConnectionState(integration)

            return (
              <div
                key={integration.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-card transition-colors hover:border-border-strong"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <IntegrationLogo integrationId={integration.id} />
                      <div>
                        <h4 className="text-[14px] font-semibold text-text-primary">
                          {integration.name}
                        </h4>
                        <span className="text-[11px] text-text-tertiary">
                          {state.count > 0
                            ? `${state.count} source${state.count > 1 ? "s" : ""} linked`
                            : "Ready to connect"}
                        </span>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                        state.label === "Connected" &&
                          "border-status-active-border bg-status-active-bg text-status-active",
                        state.label === "Syncing" &&
                          "border-status-syncing-border bg-status-syncing-bg text-status-syncing",
                        state.label === "Failed" &&
                          "border-status-failed-border bg-status-failed-bg text-status-failed",
                        (state.label === "Not connected" ||
                          state.label === "Ready") &&
                          "border-status-draft-border bg-status-draft-bg text-status-draft"
                      )}
                    >
                      {state.label === "Syncing" && (
                        <Loader2 className="size-2.5 animate-spin" />
                      )}
                      {state.label === "Connected" && (
                        <span className="size-1.5 rounded-full bg-status-active" />
                      )}
                      {state.label === "Failed" && (
                        <AlertCircle className="size-2.5" />
                      )}
                      {state.label}
                    </span>
                  </div>

                  <p className="mt-3 text-[13px] leading-relaxed text-text-secondary">
                    {integration.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-end border-t border-border pt-3.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveIntegration(integration)}
                    className="h-8 border-border bg-background px-3 text-xs font-medium text-text-primary hover:bg-surface"
                  >
                    <Plus className="size-3.5 text-text-tertiary" />
                    Connect
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 4. Connected Sources Table */}
      <section
        aria-labelledby="connected-sources-heading"
        className="overflow-hidden rounded-xl border border-border bg-card shadow-card"
      >
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3
              id="connected-sources-heading"
              className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary"
            >
              Connected sources
            </h3>
            <p className="mt-0.5 text-xs text-text-tertiary">
              Monitor sync status, indexed document counts, and manage source
              connections.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Filter */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-tertiary" />
              <Input
                value={tableQuery}
                onChange={(e) => setTableQuery(e.target.value)}
                placeholder="Filter sources..."
                aria-label="Filter connected sources"
                className="h-8 w-44 border-border bg-surface pl-8 text-xs placeholder:text-text-tertiary focus-visible:border-primary focus-visible:bg-background"
              />
            </div>

            {/* Status Tabs */}
            <div
              role="tablist"
              aria-label="Filter sources by sync status"
              className="inline-flex rounded-md border border-border bg-surface p-0.5"
            >
              {(
                [
                  { id: "All", label: `All (${sources.length})` },
                  { id: "Synced", label: `Synced (${syncedCount})` },
                  { id: "Syncing", label: `Syncing (${syncingCount})` },
                  { id: "Failed", label: `Failed (${failedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    statusFilter === tab.id
                      ? "bg-card text-text-primary shadow-2xs"
                      : "text-text-tertiary hover:text-text-secondary"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isRefreshingAll || sources.length === 0}
              onClick={handleSyncAll}
              className="h-8 border-border bg-background px-3 text-xs font-medium text-text-primary hover:bg-surface"
            >
              <RefreshCw
                className={cn(
                  "size-3.5 text-text-tertiary",
                  isRefreshingAll && "animate-spin"
                )}
              />
              {isRefreshingAll ? "Syncing..." : "Sync all"}
            </Button>
          </div>
        </div>

        {isRefreshingAll ? (
          <div className="divide-y divide-border">
            {filteredSources.map((source) => (
              <div
                key={source.id}
                className="flex items-center justify-between px-5 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <div className="size-8 animate-pulse rounded-md bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-36 animate-pulse rounded bg-muted" />
                    <div className="h-2.5 w-24 animate-pulse rounded bg-muted" />
                  </div>
                </div>
                <SyncStatusBadge status="Syncing" />
              </div>
            ))}
          </div>
        ) : filteredSources.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface text-text-tertiary">
              <BookOpen className="size-4.5" />
            </div>
            <h4 className="mt-3 text-sm font-semibold text-text-primary">
              {sources.length === 0
                ? "No knowledge sources connected"
                : `No ${statusFilter.toLowerCase()} sources found`}
            </h4>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-text-secondary">
              {sources.length === 0
                ? "Connect Google Drive, Notion, Confluence, or upload PDF/DOCX files so your AI agent can answer questions."
                : "Adjust your search query or status filter to view other connected repositories."}
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              {sources.length === 0 ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    setActiveIntegration(KNOWLEDGE_INTEGRATIONS[4])
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  <Plus className="size-3.5" />
                  Upload files
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setStatusFilter("All")
                    setTableQuery("")
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs font-medium text-text-secondary">
                <tr>
                  <th className="px-5 py-3">Source name</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Documents</th>
                  <th className="px-5 py-3">Sync status</th>
                  <th className="px-5 py-3">Last synced</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredSources.map((source) => (
                  <tr
                    key={source.id}
                    className="transition-colors hover:bg-surface/50"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <IntegrationLogo
                          integrationId={source.integrationId}
                          className="size-8"
                        />
                        <div>
                          <div className="text-[13.5px] font-medium text-text-primary">
                            {source.name}
                          </div>
                          {source.syncStatus === "Failed" &&
                            source.errorMessage && (
                              <div className="text-[11px] text-status-failed">
                                {source.errorMessage}
                              </div>
                            )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-text-secondary">
                      {source.type}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-text-primary tabular-nums">
                      {source.documents} documents
                    </td>
                    <td className="px-5 py-3.5">
                      <SyncStatusBadge status={source.syncStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-text-tertiary">
                      {source.lastSynced}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {source.syncStatus === "Failed" && (
                          <button
                            type="button"
                            onClick={() => handleResyncSource(source.id)}
                            className="rounded px-2 py-1 text-xs font-medium text-primary hover:bg-primary-subtle"
                          >
                            Retry
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setManagedSourceId(source.id)}
                          className="rounded px-2 py-1 text-xs font-medium text-text-primary hover:bg-surface"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSource(source.id)}
                          className="rounded px-2 py-1 text-xs font-medium text-text-tertiary hover:bg-status-failed-bg hover:text-status-failed"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 5. Knowledge Permissions */}
      <section
        aria-labelledby="permissions-heading"
        className="rounded-xl border border-border bg-card p-6 shadow-card"
      >
        <div className="border-b border-border pb-4">
          <h3
            id="permissions-heading"
            className="text-[15px] font-semibold text-text-primary"
          >
            Knowledge permissions
          </h3>
          <p className="mt-0.5 text-xs text-text-tertiary">
            Control which connected knowledge repositories {agentName} can use
            when generating answers.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="permissions-heading"
          className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          {(
            [
              {
                id: "all",
                title: "Allow AI agent to access all connected sources.",
                detail:
                  "Automatically includes every connected repository and newly uploaded files.",
              },
              {
                id: "restricted",
                title: "Restrict access to selected sources.",
                detail:
                  "Limit retrieval strictly to the approved knowledge sources chosen below.",
              },
            ] as const
          ).map((opt) => {
            const isSelected = permissionMode === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setPermissionMode(opt.id)}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-primary bg-primary-subtle/40 ring-1 ring-primary"
                    : "border-border bg-card hover:border-border-strong hover:bg-surface/60"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full border",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border-strong bg-background"
                  )}
                >
                  {isSelected && <Check className="size-3 stroke-[2.5]" />}
                </span>
                <div>
                  <div className="text-[13.5px] font-medium text-text-primary">
                    {opt.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {opt.detail}
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        {permissionMode === "restricted" && (
          <div className="mt-4 rounded-lg border border-border bg-surface/50 p-4">
            <div className="mb-2.5 flex items-center justify-between text-xs">
              <span className="font-medium text-text-primary">
                Approved sources for {agentName}
              </span>
              <span className="text-text-tertiary tabular-nums">
                {allowedSourceIds.length}/{sources.length} selected
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {sources.map((source) => {
                const checked = allowedSourceIds.includes(source.id)
                return (
                  <button
                    key={source.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleAllowedSource(source.id)}
                    className={cn(
                      "flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors",
                      checked
                        ? "border-primary/40 bg-card text-text-primary"
                        : "border-border bg-background text-text-secondary hover:bg-surface"
                    )}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        className={cn(
                          "flex size-4 items-center justify-center rounded border",
                          checked
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border-strong bg-background"
                        )}
                      >
                        {checked && <Check className="size-3 stroke-[2.5]" />}
                      </span>
                      {source.name}
                    </span>
                    <span className="text-[11px] text-text-tertiary">
                      {source.type}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Access Permission Policy Note */}
        <div className="mt-4 flex items-start gap-3 rounded-md border border-border bg-surface px-4 py-3 text-xs text-text-secondary">
          <Lock className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <span className="font-medium text-text-primary">
              Employee access permissions must be respected.
            </span>{" "}
            WorkMate AI automatically honors source-level permissions from
            Google Drive, Notion, and Confluence. Employees will never see
            answers derived from restricted documents they are not authorized to
            access.
          </div>
        </div>
      </section>

      {/* 6. Bottom Actions */}
      <footer className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-9 border-border bg-card px-4 text-[13.5px] font-medium text-text-secondary hover:bg-surface hover:text-text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </Button>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onSaveDraft}
            className="h-9 border-border bg-card px-4 text-[13.5px] font-medium text-text-primary hover:bg-surface"
          >
            <CheckCircle2 className="size-3.5 text-text-tertiary" />
            Save as draft
          </Button>
          <Button
            type="button"
            onClick={onContinueToInstructions}
            className="h-9 bg-primary px-4 text-[13.5px] font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Continue to Agent Instructions
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </footer>

      <ConnectSourceDialog
        key={activeIntegration?.id ?? "closed"}
        integration={activeIntegration}
        open={Boolean(activeIntegration)}
        onOpenChange={(open) => {
          if (!open) setActiveIntegration(null)
        }}
        onConnectSource={handleConnectSource}
      />

      <ManageSourceDialog
        source={managedSource}
        open={Boolean(managedSource)}
        onOpenChange={(open) => {
          if (!open) setManagedSourceId(null)
        }}
        onResync={handleResyncSource}
        onSimulateFail={handleSimulateFail}
        onRemove={handleRemoveSource}
      />
    </div>
  )
}

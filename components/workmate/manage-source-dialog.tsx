"use client"

import * as React from "react"
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { ConnectedKnowledgeSource } from "@/lib/workmate-data"
import { IntegrationLogo } from "./integration-logo"

interface ManageSourceDialogProps {
  source: ConnectedKnowledgeSource | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onResync: (sourceId: string) => void
  onSimulateFail: (sourceId: string) => void
  onRemove: (sourceId: string) => void
}

export function ManageSourceDialog({
  source,
  open,
  onOpenChange,
  onResync,
  onSimulateFail,
  onRemove,
}: ManageSourceDialogProps) {
  if (!source) return null

  const isSyncing = source.syncStatus === "Syncing"
  const isFailed = source.syncStatus === "Failed"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-border bg-card sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between pr-6">
            <div className="flex items-center gap-3">
              <IntegrationLogo integrationId={source.integrationId} />
              <div>
                <DialogTitle className="text-base font-semibold text-text-primary">
                  {source.name}
                </DialogTitle>
                <DialogDescription className="text-xs text-text-tertiary">
                  {source.type} · {source.documents} documents ·{" "}
                  {source.lastSynced}
                </DialogDescription>
              </div>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                source.syncStatus === "Synced" &&
                  "border-status-active-border bg-status-active-bg text-status-active",
                source.syncStatus === "Syncing" &&
                  "border-status-syncing-border bg-status-syncing-bg text-status-syncing",
                source.syncStatus === "Failed" &&
                  "border-status-failed-border bg-status-failed-bg text-status-failed"
              )}
            >
              {isSyncing && <Loader2 className="size-3 animate-spin" />}
              {source.syncStatus === "Synced" && (
                <CheckCircle2 className="size-3" />
              )}
              {isFailed && <AlertCircle className="size-3" />}
              {source.syncStatus}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {isFailed && (
            <div className="flex items-start justify-between gap-3 rounded-md border border-status-failed-border bg-status-failed-bg px-3.5 py-2.5 text-xs text-status-failed">
              <div>
                <div className="font-medium">Sync error detected</div>
                <p className="mt-0.5 opacity-90">
                  {source.errorMessage ??
                    "Unable to reach repository or authorization token expired."}
                </p>
              </div>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => onResync(source.id)}
                className="shrink-0 border-status-failed-border bg-card text-status-failed hover:bg-card"
              >
                Retry sync
              </Button>
            </div>
          )}

          <div className="space-y-2">
            <div className="text-xs font-medium text-text-primary">
              Indexed items preview
            </div>
            <ul className="divide-y divide-border rounded-md border border-border bg-surface/50">
              {source.sampleDocs.map((doc) => (
                <li
                  key={doc}
                  className="flex items-center justify-between px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 text-text-primary">
                    <FileText className="size-3.5 text-text-tertiary" />
                    {doc}
                  </span>
                  <span className="text-[11px] text-text-tertiary">
                    Indexed
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs">
            <span className="text-text-secondary">Sync status diagnostics</span>
            <div className="flex items-center gap-2">
              {!isFailed && (
                <button
                  type="button"
                  onClick={() => onSimulateFail(source.id)}
                  className="text-[11.5px] font-medium text-text-tertiary hover:text-status-failed"
                >
                  Simulate error
                </button>
              )}
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={isSyncing}
                onClick={() => onResync(source.id)}
                className="border-border bg-card text-text-primary"
              >
                <RefreshCw
                  className={cn("size-3", isSyncing && "animate-spin")}
                />
                {isSyncing ? "Syncing..." : "Sync now"}
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter className="justify-between border-t border-border bg-surface/60 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onRemove(source.id)
              onOpenChange(false)
            }}
            className="border-border bg-card text-status-failed hover:border-status-failed-border hover:bg-status-failed-bg"
          >
            <Trash2 className="size-3.5" />
            Remove source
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

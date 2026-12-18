"use client"

import * as React from "react"
import { Check, FileText, Globe, Loader2, Upload } from "lucide-react"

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
import { cn } from "@/lib/utils"
import type {
  ConnectedKnowledgeSource,
  KnowledgeIntegrationOption,
} from "@/lib/workmate-data"
import { IntegrationLogo } from "./integration-logo"

interface ConnectSourceDialogProps {
  integration: KnowledgeIntegrationOption | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConnectSource: (
    source: Omit<ConnectedKnowledgeSource, "id">,
    simulateFailure?: boolean
  ) => void
}

interface PendingFile {
  name: string
  ext: string
  sizeLabel: string
}

export function ConnectSourceDialog({
  integration,
  open,
  onOpenChange,
  onConnectSource,
}: ConnectSourceDialogProps) {
  const [selectedFolder, setSelectedFolder] = React.useState(
    integration?.sampleOptions?.[0]?.label ?? ""
  )
  const [websiteUrl, setWebsiteUrl] = React.useState(
    "https://help.acmecorp.com"
  )
  const [crawlMode, setCrawlMode] = React.useState<"single" | "subpages">(
    "subpages"
  )
  const [pendingFiles, setPendingFiles] = React.useState<PendingFile[]>([])
  const [isDragging, setIsDragging] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  if (!integration) return null

  function handleFilesAdded(files: FileList | null) {
    if (!files?.length) return
    const parsed: PendingFile[] = Array.from(files).map((file) => {
      const ext = file.name.split(".").pop()?.toUpperCase() || "PDF"
      const kb = Math.max(1, Math.round(file.size / 1024))
      return {
        name: file.name,
        ext,
        sizeLabel: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
      }
    })
    setPendingFiles((prev) => [...prev, ...parsed])
  }

  function handleAddSampleFiles() {
    setPendingFiles([
      {
        name: "IT_Onboarding_Checklist_2026.pdf",
        ext: "PDF",
        sizeLabel: "420 KB",
      },
      {
        name: "VPN_Troubleshooting_Guide.docx",
        ext: "DOCX",
        sizeLabel: "185 KB",
      },
    ])
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!integration) return

    setIsSubmitting(true)

    if (integration.id === "upload-files") {
      const filesToAdd =
        pendingFiles.length > 0
          ? pendingFiles
          : [
              {
                name: "Employee_IT_FAQ.pdf",
                ext: "PDF",
                sizeLabel: "310 KB",
              },
            ]
      const primaryName =
        filesToAdd.length === 1
          ? filesToAdd[0].name.replace(/\.[^.]+$/, "").replaceAll("_", " ")
          : `${filesToAdd[0].name.replace(/\.[^.]+$/, "").replaceAll("_", " ")} (+${filesToAdd.length - 1} more)`

      onConnectSource({
        name: primaryName,
        type: filesToAdd[0].ext,
        integrationId: "upload-files",
        documents: filesToAdd.length,
        syncStatus: "Syncing",
        lastSynced: "Syncing now",
        sampleDocs: filesToAdd.map((f) => f.name),
      })
      onOpenChange(false)
      return
    }

    if (integration.id === "website-url") {
      const trimmed = websiteUrl.trim() || "https://help.acmecorp.com"
      const simulateFailure =
        trimmed.toLowerCase().includes("error") ||
        trimmed.toLowerCase().includes("fail")
      const cleanHost = trimmed.replace(/^https?:\/\//, "").replace(/\/.*$/, "")

      onConnectSource(
        {
          name: cleanHost || "Company Help Center",
          type: "Website",
          integrationId: "website-url",
          documents: crawlMode === "subpages" ? 18 : 1,
          syncStatus: "Syncing",
          lastSynced: "Syncing now",
          sampleDocs: [
            trimmed,
            ...(crawlMode === "subpages"
              ? [`${trimmed}/getting-started`, `${trimmed}/security-faq`]
              : []),
          ],
        },
        simulateFailure
      )
      onOpenChange(false)
      return
    }

    const chosenOption =
      integration.sampleOptions?.find((o) => o.label === selectedFolder) ??
      integration.sampleOptions?.[0]

    onConnectSource({
      name: chosenOption?.label ?? `${integration.name} Workspace`,
      type: integration.typeLabel,
      integrationId: integration.id,
      documents: chosenOption?.docCount ?? 16,
      syncStatus: "Syncing",
      lastSynced: "Syncing now",
      sampleDocs: [
        `${chosenOption?.label ?? integration.name} — Index`,
        "Access & Permissions Reference",
        "Standard Operating Procedures",
      ],
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-border bg-card sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <IntegrationLogo integrationId={integration.id} />
            <div>
              <DialogTitle className="text-base font-semibold text-text-primary">
                Connect {integration.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-text-secondary">
                {integration.description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {integration.sampleOptions && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-text-primary">
                Select workspace or folder to index
              </Label>
              <div className="space-y-2">
                {integration.sampleOptions.map((option) => {
                  const isSelected = selectedFolder === option.label
                  return (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => setSelectedFolder(option.label)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left text-xs transition-colors",
                        isSelected
                          ? "border-primary bg-primary-subtle/40 text-text-primary ring-1 ring-primary/30"
                          : "border-border bg-background text-text-secondary hover:bg-surface"
                      )}
                    >
                      <span className="flex items-center gap-2.5 font-medium">
                        <span
                          className={cn(
                            "flex size-4 items-center justify-center rounded-full border",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border-strong bg-background"
                          )}
                        >
                          {isSelected && (
                            <Check className="size-2.5 stroke-[2.5]" />
                          )}
                        </span>
                        {option.label}
                      </span>
                      <span className="text-[11px] text-text-tertiary tabular-nums">
                        {option.docCount} docs
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {integration.id === "website-url" && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="website-url-input"
                  className="text-xs font-medium text-text-primary"
                >
                  Company website or help center URL
                </Label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-tertiary" />
                  <Input
                    id="website-url-input"
                    type="url"
                    required
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://help.acmecorp.com"
                    className="h-9 border-border bg-background pl-8 text-sm"
                  />
                </div>
                <p className="text-[11px] text-text-tertiary">
                  Public or VPN-allowlisted documentation pages will be indexed.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-text-primary">
                  Import scope
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: "subpages",
                        label: "Include subpages",
                        detail: "Crawl linked docs",
                      },
                      {
                        id: "single",
                        label: "Single page only",
                        detail: "Index exact URL",
                      },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setCrawlMode(mode.id)}
                      className={cn(
                        "rounded-md border px-3 py-2 text-left transition-colors",
                        crawlMode === mode.id
                          ? "border-primary bg-primary-subtle/40"
                          : "border-border bg-background hover:bg-surface"
                      )}
                    >
                      <div className="text-xs font-medium text-text-primary">
                        {mode.label}
                      </div>
                      <div className="text-[11px] text-text-tertiary">
                        {mode.detail}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {integration.id === "upload-files" && (
            <div className="space-y-3">
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  handleFilesAdded(e.dataTransfer.files)
                }}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-7 text-center transition-colors",
                  isDragging
                    ? "border-primary bg-primary-subtle/40"
                    : "border-border-strong bg-surface/60 hover:bg-surface"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFilesAdded(e.target.files)}
                />
                <div className="flex size-9 items-center justify-center rounded-md border border-border bg-card text-text-secondary">
                  <Upload className="size-4" />
                </div>
                <p className="mt-2.5 text-xs font-medium text-text-primary">
                  Click to browse or drag and drop files
                </p>
                <p className="mt-0.5 text-[11px] text-text-tertiary">
                  Supports PDF, DOCX, and TXT up to 25 MB each
                </p>
              </div>

              {pendingFiles.length > 0 ? (
                <ul className="space-y-1.5">
                  {pendingFiles.map((file, idx) => (
                    <li
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between rounded-md border border-border bg-surface px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium text-text-primary">
                        <FileText className="size-3.5 text-text-tertiary" />
                        {file.name}
                      </span>
                      <span className="font-mono text-[11px] text-text-tertiary">
                        {file.ext} · {file.sizeLabel}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center justify-between rounded-md border border-border bg-surface/50 px-3 py-2 text-[11.5px] text-text-secondary">
                  <span>Need a quick test upload?</span>
                  <button
                    type="button"
                    onClick={handleAddSampleFiles}
                    className="font-medium text-primary hover:underline"
                  >
                    Load sample IT docs
                  </button>
                </div>
              )}
            </div>
          )}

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
              disabled={isSubmitting}
              className="bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Connecting...
                </>
              ) : integration.id === "upload-files" ? (
                "Upload & Sync"
              ) : (
                "Connect & Sync"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

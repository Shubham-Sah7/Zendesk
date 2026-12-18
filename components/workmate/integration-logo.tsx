import * as React from "react"
import { FileUp, Globe } from "lucide-react"

import { cn } from "@/lib/utils"
import type { KnowledgeIntegrationId } from "@/lib/workmate-data"

interface IntegrationLogoProps {
  integrationId: KnowledgeIntegrationId
  className?: string
}

export function IntegrationLogo({
  integrationId,
  className,
}: IntegrationLogoProps) {
  return (
    <div
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface",
        className
      )}
    >
      {integrationId === "google-drive" && (
        <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
          <path
            d="M8.25 4.5h7.5l5 8.66-3.75 6.34H7L3.25 13.16 8.25 4.5Z"
            fill="none"
            stroke="#334155"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M8.25 4.5 15.75 19.5M15.75 4.5 8.25 19.5M3.25 13.16h17.5"
            stroke="#2563eb"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}

      {integrationId === "notion" && (
        <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
          <rect
            x="4.5"
            y="4"
            width="15"
            height="16"
            rx="2"
            fill="none"
            stroke="#18181b"
            strokeWidth="1.6"
          />
          <path
            d="M9 16V8l6 8V8"
            fill="none"
            stroke="#18181b"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {integrationId === "confluence" && (
        <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
          <path
            d="M4.5 14.8c2.1-3.1 4.4-3.7 7.4-2.1l3.1 1.6c1.5.8 2.8.5 4.2-.8"
            fill="none"
            stroke="#2563eb"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M19.5 9.2c-2.1 3.1-4.4 3.7-7.4 2.1L9 9.7C7.5 8.9 6.2 9.2 4.8 10.5"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}

      {integrationId === "website-url" && (
        <Globe className="size-4.5 stroke-[1.75] text-text-secondary" />
      )}

      {integrationId === "upload-files" && (
        <FileUp className="size-4.5 stroke-[1.75] text-text-secondary" />
      )}
    </div>
  )
}

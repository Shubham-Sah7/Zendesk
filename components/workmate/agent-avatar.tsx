import * as React from "react"
import {
  Banknote,
  Bot,
  HeartHandshake,
  Headset,
  Rocket,
  ShieldCheck,
  Wallet,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { AGENT_AVATARS, type AgentAvatarId } from "@/lib/workmate-data"

const AVATAR_ICON_MAP: Record<
  AgentAvatarId,
  React.ComponentType<{ className?: string }>
> = {
  "shield-blue": ShieldCheck,
  "core-charcoal": Bot,
  "headphones-slate": Headset,
  "layers-indigo": Rocket,
  "sparkles-teal": HeartHandshake,
  "briefcase-zinc": Wallet,
  "banknote-amber": Banknote,
}

interface AgentAvatarProps {
  avatarId?: string
  size?: "sm" | "md" | "lg"
  className?: string
}

export function AgentAvatar({
  avatarId = "shield-blue",
  size = "md",
  className,
}: AgentAvatarProps) {
  const preset =
    AGENT_AVATARS.find((item) => item.id === avatarId) ?? AGENT_AVATARS[0]
  const Icon = AVATAR_ICON_MAP[preset.id]

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md border",
        preset.bgClass,
        preset.textClass,
        preset.borderClass,
        size === "sm" && "size-6 [&_svg]:size-3.5",
        size === "md" && "size-8 [&_svg]:size-4",
        size === "lg" && "size-10 [&_svg]:size-5",
        className
      )}
    >
      <Icon className="stroke-[1.75]" />
    </div>
  )
}

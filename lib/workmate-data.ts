export type NavSectionId =
  | "overview"
  | "setup"
  | "ai-agents"
  | "knowledge-sources"
  | "workflows"
  | "integrations"
  | "conversations"
  | "analytics"
  | "settings"

export type WorkspaceViewId =
  | NavSectionId
  | "create-agent"
  | "agent-instructions"
  | "test-agent"
  | "deploy-channels"

export interface NavItem {
  id: NavSectionId
  label: string
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview" },
  { id: "setup", label: "Setup guide" },
  { id: "ai-agents", label: "AI Agents" },
  { id: "knowledge-sources", label: "Knowledge Sources" },
  { id: "workflows", label: "Workflows" },
  { id: "integrations", label: "Integrations" },
  { id: "conversations", label: "Conversations" },
  { id: "analytics", label: "Analytics" },
  { id: "settings", label: "Settings" },
]

export type AgentStatus = "Active" | "Draft"

export interface AIAgent {
  id: string
  name: string
  status: AgentStatus
  conversations: number
  lastActivity: string
  domain: string
  description: string
  resolutionRate: number
  avgResponseSeconds: number
  knowledgeSources: string[]
  workflows: string[]
  featuredOnOverview?: boolean
  avatarId?: string
  capabilities?: string[]
}

export const INITIAL_AGENTS: AIAgent[] = [
  {
    id: "agent-it-support",
    name: "IT Support Agent",
    status: "Active",
    conversations: 1142,
    lastActivity: "2 mins ago",
    domain: "IT & Security",
    description:
      "Resolves SSO lockouts, VPN connectivity issues, and provisions approved SaaS tools via Okta and Jira.",
    resolutionRate: 82,
    avgResponseSeconds: 9,
    knowledgeSources: [
      "Confluence IT Wiki",
      "Okta Directory Docs",
      "Jira Service Desk",
    ],
    workflows: ["Okta Software Access Approval", "MFA Reset Verification"],
    featuredOnOverview: true,
    avatarId: "shield-blue",
  },
  {
    id: "agent-hr-assistant",
    name: "HR Assistant",
    status: "Active",
    conversations: 896,
    lastActivity: "14 mins ago",
    domain: "People & HR",
    description:
      "Answers questions on PTO accruals, parental leave, open enrollment, and company handbook policies.",
    resolutionRate: 76,
    avgResponseSeconds: 13,
    knowledgeSources: [
      "Employee Handbook 2026",
      "Workday Benefits Guide",
      "Confluence HR Policies",
    ],
    workflows: ["PTO Balance Check", "Employment Verification Letter"],
    featuredOnOverview: true,
    avatarId: "sparkles-teal",
  },
  {
    id: "agent-finance-assistant",
    name: "Finance Assistant",
    status: "Draft",
    conversations: 0,
    lastActivity: "2 hours ago",
    domain: "Finance & Payroll",
    description:
      "Assists employees with expense reimbursement rules, corporate card limits, and payroll cycle questions.",
    resolutionRate: 0,
    avgResponseSeconds: 0,
    knowledgeSources: ["Global Expense Policy", "NetSuite Procurement FAQ"],
    workflows: ["Expense Policy Pre-check"],
    featuredOnOverview: true,
    avatarId: "briefcase-zinc",
  },
  {
    id: "agent-onboarding",
    name: "Onboarding Concierge",
    status: "Active",
    conversations: 264,
    lastActivity: "38 mins ago",
    domain: "Onboarding",
    description:
      "Guides new hires through Day 1 setup, equipment requests, and mandatory compliance training.",
    resolutionRate: 79,
    avgResponseSeconds: 14,
    knowledgeSources: ["New Hire Playbook", "IT Equipment Catalog"],
    workflows: ["New Hire Equipment Provisioning"],
    featuredOnOverview: false,
    avatarId: "layers-indigo",
  },
  {
    id: "agent-payroll",
    name: "Payroll Specialist",
    status: "Active",
    conversations: 178,
    lastActivity: "1 hour ago",
    domain: "Payroll",
    description:
      "Handles W-2 / tax withholding updates, direct deposit queries, and bonus payout timelines.",
    resolutionRate: 71,
    avgResponseSeconds: 16,
    knowledgeSources: ["ADP Payroll FAQ", "Global Compensation Policy"],
    workflows: ["Direct Deposit Update Guide"],
    featuredOnOverview: false,
    avatarId: "banknote-amber",
  },
]

export interface UsageDayPoint {
  date: string
  dayLabel: string
  conversations: number
  resolutionRate: number
  escalated: number
}

// 7-day dataset: total conversations = 2,480; average resolution rate = 78%
export const USAGE_ANALYTICS_7D: UsageDayPoint[] = [
  {
    date: "Dec 12",
    dayLabel: "Sat, Dec 12",
    conversations: 260,
    resolutionRate: 75,
    escalated: 65,
  },
  {
    date: "Dec 13",
    dayLabel: "Sun, Dec 13",
    conversations: 240,
    resolutionRate: 76,
    escalated: 58,
  },
  {
    date: "Dec 14",
    dayLabel: "Mon, Dec 14",
    conversations: 385,
    resolutionRate: 77,
    escalated: 89,
  },
  {
    date: "Dec 15",
    dayLabel: "Tue, Dec 15",
    conversations: 410,
    resolutionRate: 78,
    escalated: 90,
  },
  {
    date: "Dec 16",
    dayLabel: "Wed, Dec 16",
    conversations: 395,
    resolutionRate: 79,
    escalated: 83,
  },
  {
    date: "Dec 17",
    dayLabel: "Thu, Dec 17",
    conversations: 420,
    resolutionRate: 80,
    escalated: 84,
  },
  {
    date: "Dec 18",
    dayLabel: "Fri, Dec 18",
    conversations: 370,
    resolutionRate: 81,
    escalated: 70,
  },
]

export type ActivityCategory = "agent" | "knowledge" | "workflow"

export interface ActivityEvent {
  id: string
  title: string
  detail: string
  timestamp: string
  category: ActivityCategory
  actor: string
}

export const INITIAL_ACTIVITIES: ActivityEvent[] = [
  {
    id: "act-1",
    title: "New AI agent created.",
    detail: "Finance Assistant initialized in Draft mode",
    timestamp: "2 hours ago",
    category: "agent",
    actor: "Alex Morgan",
  },
  {
    id: "act-2",
    title: "Knowledge source connected.",
    detail: "Confluence HR Policy Space synced (148 documents)",
    timestamp: "5 hours ago",
    category: "knowledge",
    actor: "Alex Morgan",
  },
  {
    id: "act-3",
    title: "Workflow successfully published.",
    detail: "Okta Software Access Approval v2.4 went live",
    timestamp: "Yesterday",
    category: "workflow",
    actor: "Sarah Chen",
  },
]

export interface NotificationItem {
  id: string
  title: string
  description: string
  time: string
  unread: boolean
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "IT Support Agent resolution rate up +4%",
    description: "Resolved 184 Okta access tickets automatically today.",
    time: "18m ago",
    unread: true,
  },
  {
    id: "notif-2",
    title: "Confluence HR sync completed",
    description: "148 policy pages indexed with zero parsing errors.",
    time: "5h ago",
    unread: true,
  },
  {
    id: "notif-3",
    title: "Finance Assistant ready for review",
    description: "Draft configuration saved. Connect NetSuite to activate.",
    time: "1d ago",
    unread: false,
  },
]

export interface KnowledgeSourceItem {
  id: string
  name: string
  provider: string
  documents: number
  lastSynced: string
  status: "Synced" | "Syncing"
  assignedAgents: string[]
}

export const KNOWLEDGE_SOURCES: KnowledgeSourceItem[] = [
  {
    id: "ks-1",
    name: "Confluence IT Wiki",
    provider: "Atlassian Confluence",
    documents: 312,
    lastSynced: "12 mins ago",
    status: "Synced",
    assignedAgents: ["IT Support Agent", "Onboarding Concierge"],
  },
  {
    id: "ks-2",
    name: "Confluence HR Policies",
    provider: "Atlassian Confluence",
    documents: 148,
    lastSynced: "5 hours ago",
    status: "Synced",
    assignedAgents: ["HR Assistant"],
  },
  {
    id: "ks-3",
    name: "Employee Handbook 2026",
    provider: "Notion",
    documents: 64,
    lastSynced: "1 hour ago",
    status: "Synced",
    assignedAgents: ["HR Assistant", "Onboarding Concierge"],
  },
  {
    id: "ks-4",
    name: "Global Expense Policy",
    provider: "Google Drive",
    documents: 29,
    lastSynced: "2 hours ago",
    status: "Synced",
    assignedAgents: ["Finance Assistant"],
  },
]

export interface WorkflowItem {
  id: string
  name: string
  trigger: string
  steps: number
  runs7d: number
  status: "Published" | "Draft"
  agent: string
}

export const WORKFLOWS: WorkflowItem[] = [
  {
    id: "wf-1",
    name: "Okta Software Access Approval",
    trigger: "Employee requests SaaS license in Slack",
    steps: 4,
    runs7d: 318,
    status: "Published",
    agent: "IT Support Agent",
  },
  {
    id: "wf-2",
    name: "MFA Reset Verification",
    trigger: "Employee locked out of SSO",
    steps: 3,
    runs7d: 204,
    status: "Published",
    agent: "IT Support Agent",
  },
  {
    id: "wf-3",
    name: "Employment Verification Letter",
    trigger: "Employee requests proof of employment",
    steps: 3,
    runs7d: 92,
    status: "Published",
    agent: "HR Assistant",
  },
  {
    id: "wf-4",
    name: "Expense Policy Pre-check",
    trigger: "Receipt submitted over $500",
    steps: 5,
    runs7d: 0,
    status: "Draft",
    agent: "Finance Assistant",
  },
]

export interface IntegrationItem {
  id: string
  name: string
  category: string
  status: "Connected" | "Available"
  description: string
}

export const INTEGRATIONS: IntegrationItem[] = [
  {
    id: "int-slack",
    name: "Slack",
    category: "Messaging",
    status: "Connected",
    description: "Primary employee support channel across #ask-it and #ask-hr.",
  },
  {
    id: "int-teams",
    name: "Microsoft Teams",
    category: "Messaging",
    status: "Connected",
    description:
      "Deploy interactive Adaptive Cards and 1:1 bot support inside Microsoft Teams.",
  },
  {
    id: "int-okta",
    name: "Okta",
    category: "Identity & Access",
    status: "Connected",
    description:
      "Automated app provisioning, group assignment, and MFA resets.",
  },
  {
    id: "int-workday",
    name: "Workday",
    category: "HRIS",
    status: "Connected",
    description: "Syncs PTO balances, org chart, and benefits eligibility.",
  },
  {
    id: "int-jira",
    name: "Jira Service Management",
    category: "Ticketing",
    status: "Connected",
    description: "Creates and updates escalated IT tickets automatically.",
  },
  {
    id: "int-netsuite",
    name: "NetSuite",
    category: "Finance",
    status: "Available",
    description: "Connect PO approvals and vendor reimbursement status.",
  },
]

export interface ConversationItem {
  id: string
  employee: string
  department: string
  topic: string
  agent: string
  status: "Resolved by AI" | "Escalated"
  responseTime: string
  timestamp: string
}

export const RECENT_CONVERSATIONS: ConversationItem[] = [
  {
    id: "conv-1042",
    employee: "Maya Lin",
    department: "Product Design",
    topic: "Figma enterprise seat provisioning request",
    agent: "IT Support Agent",
    status: "Resolved by AI",
    responseTime: "8s",
    timestamp: "2 mins ago",
  },
  {
    id: "conv-1041",
    employee: "Jordan Patel",
    department: "Engineering",
    topic: "Parental leave policy & California top-up schedule",
    agent: "HR Assistant",
    status: "Resolved by AI",
    responseTime: "11s",
    timestamp: "14 mins ago",
  },
  {
    id: "conv-1040",
    employee: "Elena Rostova",
    department: "Sales",
    topic: "VPN certificate renewal on macOS Sequoia",
    agent: "IT Support Agent",
    status: "Resolved by AI",
    responseTime: "10s",
    timestamp: "26 mins ago",
  },
  {
    id: "conv-1039",
    employee: "Marcus Vance",
    department: "Operations",
    topic: "Laptop replacement warranty exception",
    agent: "IT Support Agent",
    status: "Escalated",
    responseTime: "14s",
    timestamp: "41 mins ago",
  },
  {
    id: "conv-1038",
    employee: "Priya Nair",
    department: "Finance",
    topic: "Q4 commuter benefit rollover limit",
    agent: "HR Assistant",
    status: "Resolved by AI",
    responseTime: "12s",
    timestamp: "55 mins ago",
  },
]

export type AgentAvatarId =
  | "shield-blue"
  | "core-charcoal"
  | "headphones-slate"
  | "layers-indigo"
  | "sparkles-teal"
  | "briefcase-zinc"
  | "banknote-amber"

export interface AgentAvatarPreset {
  id: AgentAvatarId
  label: string
  bgClass: string
  textClass: string
  borderClass: string
}

export const AGENT_AVATARS: AgentAvatarPreset[] = [
  {
    id: "shield-blue",
    label: "IT Shield",
    bgClass: "bg-primary-subtle",
    textClass: "text-primary",
    borderClass: "border-primary/25",
  },
  {
    id: "core-charcoal",
    label: "Core Assistant",
    bgClass: "bg-secondary",
    textClass: "text-text-primary",
    borderClass: "border-border-strong",
  },
  {
    id: "headphones-slate",
    label: "Service Desk",
    bgClass: "bg-slate-100",
    textClass: "text-slate-700",
    borderClass: "border-slate-200",
  },
  {
    id: "layers-indigo",
    label: "Onboarding",
    bgClass: "bg-indigo-50",
    textClass: "text-indigo-700",
    borderClass: "border-indigo-200",
  },
  {
    id: "sparkles-teal",
    label: "HR Care",
    bgClass: "bg-emerald-50",
    textClass: "text-emerald-700",
    borderClass: "border-emerald-200",
  },
  {
    id: "briefcase-zinc",
    label: "Finance Ops",
    bgClass: "bg-zinc-100",
    textClass: "text-zinc-700",
    borderClass: "border-zinc-300",
  },
  {
    id: "banknote-amber",
    label: "Payroll",
    bgClass: "bg-amber-50",
    textClass: "text-amber-700",
    borderClass: "border-amber-200",
  },
]

export type AgentPurposeId =
  | "it-support"
  | "hr-assistant"
  | "finance-assistant"
  | "general-support"

export interface PreviewMessage {
  role: "employee" | "agent"
  text: string
}

export interface AgentPurposeOption {
  id: AgentPurposeId
  title: string
  domain: string
  subtitle: string
  defaultName: string
  defaultDescription: string
  defaultAvatarId: AgentAvatarId
  recommendedSources: string[]
  previewMessages: PreviewMessage[]
  actionNote: string
}

export const AGENT_PURPOSES: AgentPurposeOption[] = [
  {
    id: "it-support",
    title: "IT Support",
    domain: "IT & Security",
    subtitle: "Software access, SSO resets, hardware, and troubleshooting.",
    defaultName: "IT Support Assistant",
    defaultDescription:
      "Helps employees with IT-related questions and requests.",
    defaultAvatarId: "shield-blue",
    recommendedSources: ["Confluence IT Wiki"],
    previewMessages: [
      {
        role: "employee",
        text: "Hi, I need access to Figma.",
      },
      {
        role: "agent",
        text: "Sure! I can help you with that. Can you tell me which project you need access to?",
      },
      {
        role: "employee",
        text: "Project Alpha.",
      },
      {
        role: "agent",
        text: "Great! I'll check the access requirements and initiate your request.",
      },
    ],
    actionNote: "Access workflow check · Figma (Project Alpha)",
  },
  {
    id: "hr-assistant",
    title: "HR Assistant",
    domain: "People & HR",
    subtitle: "PTO policies, benefits enrollment, and employee onboarding.",
    defaultName: "HR Assistant",
    defaultDescription:
      "Answers employee questions on PTO, benefits, and company policies.",
    defaultAvatarId: "sparkles-teal",
    recommendedSources: ["Confluence HR Policies", "Employee Handbook 2026"],
    previewMessages: [
      {
        role: "employee",
        text: "Hi, how many days of parental leave do we offer?",
      },
      {
        role: "agent",
        text: "Sure! Full-time employees receive 16 weeks of paid parental leave. Would you like me to share the Workday request steps?",
      },
      {
        role: "employee",
        text: "Yes, please.",
      },
      {
        role: "agent",
        text: "I've sent the Workday leave checklist and notified your People Partner guide if you need custom scheduling.",
      },
    ],
    actionNote: "Policy lookup · Employee Handbook 2026",
  },
  {
    id: "finance-assistant",
    title: "Finance Assistant",
    domain: "Finance & Payroll",
    subtitle: "Expense policies, corporate cards, invoices, and payroll.",
    defaultName: "Finance Assistant",
    defaultDescription:
      "Assists employees with expense reimbursement rules and payroll queries.",
    defaultAvatarId: "briefcase-zinc",
    recommendedSources: ["Global Expense Policy"],
    previewMessages: [
      {
        role: "employee",
        text: "What is the meal reimbursement limit for client travel?",
      },
      {
        role: "agent",
        text: "Our Global Expense Policy covers up to $75 per day for travel meals. Would you like me to pre-check a receipt?",
      },
      {
        role: "employee",
        text: "Yes, it's $64 from yesterday.",
      },
      {
        role: "agent",
        text: "Great! That falls within policy. I can attach the expense guide and submit it for standard approval.",
      },
    ],
    actionNote: "Policy check · Global Expense Policy",
  },
  {
    id: "general-support",
    title: "General Employee Support",
    domain: "Workplace & Ops",
    subtitle: "Office facilities, travel policy, and cross-team questions.",
    defaultName: "General Support Assistant",
    defaultDescription:
      "Guides employees across workplace policies, office access, and FAQs.",
    defaultAvatarId: "core-charcoal",
    recommendedSources: ["Employee Handbook 2026"],
    previewMessages: [
      {
        role: "employee",
        text: "How do I request a visitor badge for Friday?",
      },
      {
        role: "agent",
        text: "I can register your guest right away. What is your visitor's name and arrival time?",
      },
      {
        role: "employee",
        text: "Jordan Lee at 10:00 AM.",
      },
      {
        role: "agent",
        text: "All set—I've logged Jordan Lee's visitor pass and sent lobby check-in instructions.",
      },
    ],
    actionNote: "Workplace workflow · Visitor pass request",
  },
]

export interface AgentCapabilityOption {
  id: string
  label: string
  helper: string
  defaultEnabled: boolean
}

export const AGENT_CAPABILITIES: AgentCapabilityOption[] = [
  {
    id: "cap-answer",
    label: "Answer employee questions.",
    helper:
      "Uses connected company knowledge sources with cited policy answers.",
    defaultEnabled: true,
  },
  {
    id: "cap-raise-requests",
    label: "Help employees raise support requests.",
    helper:
      "Collects required details and opens structured tickets automatically.",
    defaultEnabled: true,
  },
  {
    id: "cap-software-access",
    label: "Automate software access requests.",
    helper: "Verifies eligibility and triggers Okta or approval workflows.",
    defaultEnabled: true,
  },
  {
    id: "cap-escalate",
    label: "Escalate complex issues to human support.",
    helper:
      "Routes sensitive or unresolved threads to the right specialist queue.",
    defaultEnabled: false,
  },
]

export type KnowledgeSyncStatus = "Synced" | "Syncing" | "Failed"

export type KnowledgeIntegrationId =
  | "google-drive"
  | "notion"
  | "confluence"
  | "website-url"
  | "upload-files"

export interface KnowledgeIntegrationOption {
  id: KnowledgeIntegrationId
  name: string
  description: string
  typeLabel: string
  defaultStatus: "Connected" | "Not connected" | "Ready"
  sampleOptions?: { label: string; docCount: number }[]
}

export const KNOWLEDGE_INTEGRATIONS: KnowledgeIntegrationOption[] = [
  {
    id: "google-drive",
    name: "Google Drive",
    description: "Connect company documents.",
    typeLabel: "Google Drive",
    defaultStatus: "Connected",
    sampleOptions: [
      { label: "IT Operations & Hardware Drive", docCount: 18 },
      { label: "Company Policy Archive", docCount: 24 },
      { label: "Software Procurement Folders", docCount: 14 },
    ],
  },
  {
    id: "notion",
    name: "Notion",
    description: "Import internal knowledge pages.",
    typeLabel: "Notion",
    defaultStatus: "Connected",
    sampleOptions: [
      { label: "IT Onboarding & Troubleshooting Wiki", docCount: 22 },
      { label: "Engineering Tooling Playbooks", docCount: 19 },
      { label: "Workplace & Benefits FAQ", docCount: 15 },
    ],
  },
  {
    id: "confluence",
    name: "Confluence",
    description: "Connect company documentation.",
    typeLabel: "Confluence",
    defaultStatus: "Connected",
    sampleOptions: [
      { label: "Infra & Access Control Space", docCount: 27 },
      { label: "Enterprise IT Runbooks", docCount: 34 },
      { label: "SOC2 Compliance Procedures", docCount: 16 },
    ],
  },
  {
    id: "website-url",
    name: "Website URL",
    description: "Import content from company websites.",
    typeLabel: "Website",
    defaultStatus: "Not connected",
  },
  {
    id: "upload-files",
    name: "Upload files",
    description: "Upload PDF, DOCX and TXT files.",
    typeLabel: "PDF",
    defaultStatus: "Ready",
  },
]

export interface ConnectedKnowledgeSource {
  id: string
  name: string
  type: string
  integrationId: KnowledgeIntegrationId
  documents: number
  syncStatus: KnowledgeSyncStatus
  lastSynced: string
  errorMessage?: string
  sampleDocs: string[]
}

// Initial connected sources: 4 sources, 128 documents indexed (12 + 45 + 31 + 40)
export const INITIAL_CONNECTED_SOURCES: ConnectedKnowledgeSource[] = [
  {
    id: "ks-row-1",
    name: "Employee Handbook",
    type: "PDF",
    integrationId: "upload-files",
    documents: 12,
    syncStatus: "Synced",
    lastSynced: "10 minutes ago",
    sampleDocs: [
      "Acme_Employee_Handbook_2026.pdf",
      "Remote_Equipment_Reimbursement_Policy.pdf",
      "Code_of_Conduct_v4.pdf",
    ],
  },
  {
    id: "ks-row-2",
    name: "IT Policies",
    type: "Google Drive",
    integrationId: "google-drive",
    documents: 45,
    syncStatus: "Synced",
    lastSynced: "10 minutes ago",
    sampleDocs: [
      "Approved SaaS Software Catalog",
      "Okta SSO & MFA Enrollment Guide",
      "macOS Endpoint Encryption Standard",
    ],
  },
  {
    id: "ks-row-3",
    name: "HR Knowledge Base",
    type: "Notion",
    integrationId: "notion",
    documents: 31,
    syncStatus: "Synced",
    lastSynced: "25 minutes ago",
    sampleDocs: [
      "PTO & Holiday Calendar 2026",
      "Parental Leave Guidelines",
      "Benefits Enrollment FAQ",
    ],
  },
  {
    id: "ks-row-4",
    name: "Security Guidelines",
    type: "Confluence",
    integrationId: "confluence",
    documents: 40,
    syncStatus: "Syncing",
    lastSynced: "Syncing now",
    sampleDocs: [
      "Incident Response Runbook",
      "VPN Certificate Renewal SOP",
      "Zero-Trust Access Policy",
    ],
  },
]

export type KnowledgePermissionMode = "all" | "restricted"

export type AgentToneId = "professional" | "friendly" | "concise" | "empathetic"

export interface AgentToneOption {
  id: AgentToneId
  label: string
  description: string
  sampleFollowUp: string
  sampleDirect: string
}

export const AGENT_TONES: AgentToneOption[] = [
  {
    id: "professional",
    label: "Professional",
    description: "Clear, structured, and business-appropriate.",
    sampleFollowUp:
      "Of course! I can help you troubleshoot this. First, could you tell me whether you're using Windows or macOS?",
    sampleDirect:
      "Of course! To speed up a slow laptop, please close high-memory browser tabs, restart your device, and check available disk space in System Settings.",
  },
  {
    id: "friendly",
    label: "Friendly",
    description: "Warm, approachable, and conversational.",
    sampleFollowUp:
      "Happy to help with that! Let's get your laptop running smoothly again. First, are you using Windows or macOS?",
    sampleDirect:
      "Happy to help! Try closing unused tabs, restarting your laptop, and verifying you have at least 15% free storage.",
  },
  {
    id: "concise",
    label: "Concise",
    description: "Short, direct answers with zero filler.",
    sampleFollowUp: "I can help troubleshoot. Are you on Windows or macOS?",
    sampleDirect:
      "Check Activity Monitor / Task Manager for high CPU apps, ensure 15%+ free disk space, and reboot.",
  },
  {
    id: "empathetic",
    label: "Empathetic",
    description: "Patient and reassuring for urgent issues.",
    sampleFollowUp:
      "I understand how disruptive a slow laptop can be—let's get this sorted out together. First, could you let me know whether you're using Windows or macOS?",
    sampleDirect:
      "I know a slow laptop makes it hard to get work done. Let's start with two quick steps: restart your device and check for pending OS updates.",
  },
]

export interface SuggestedPromptOption {
  id: string
  label: string
  snippet: string
}

export const SUGGESTED_INSTRUCTION_PROMPTS: SuggestedPromptOption[] = [
  {
    id: "prompt-os",
    label: "Verify OS & device model",
    snippet:
      "Always ask for the employee's operating system (Windows or macOS) before giving device troubleshooting steps.",
  },
  {
    id: "prompt-cite",
    label: "Cite approved policy docs",
    snippet:
      "Reference the exact document or policy title from connected knowledge sources whenever answering policy questions.",
  },
  {
    id: "prompt-sla",
    label: "Share ticket SLA on escalation",
    snippet:
      "When escalating an issue to human IT support, provide the expected 2-hour response SLA and ticket reference.",
  },
  {
    id: "prompt-steps",
    label: "Use numbered troubleshooting steps",
    snippet:
      "Format multi-step fixes as brief numbered steps so employees can follow them quickly.",
  },
]

export interface BehaviourRuleItem {
  id: string
  label: string
  explanation: string
  defaultEnabled: boolean
}

export const BEHAVIOUR_RULES: BehaviourRuleItem[] = [
  {
    id: "rule-approved-sources",
    label: "Only answer using approved knowledge sources.",
    explanation:
      "Prevents the agent from guessing or using outside information not verified by your IT team.",
    defaultEnabled: true,
  },
  {
    id: "rule-follow-up",
    label: "Ask follow-up questions when information is missing.",
    explanation:
      "Gathers missing context such as OS version, app name, or error code before proposing a fix.",
    defaultEnabled: true,
  },
  {
    id: "rule-escalate",
    label: "Escalate unresolved issues to human support.",
    explanation:
      "Automatically creates an IT service ticket when the employee remains blocked after troubleshooting.",
    defaultEnabled: true,
  },
  {
    id: "rule-no-confidential",
    label: "Never share confidential company information.",
    explanation:
      "Blocks disclosure of sensitive executive data, credentials, private financials, or employee records.",
    defaultEnabled: true,
  },
  {
    id: "rule-confirm-actions",
    label: "Confirm with employees before initiating important actions.",
    explanation:
      "Requires explicit confirmation before provisioning paid software licenses or resetting SSO credentials.",
    defaultEnabled: false,
  },
]

export interface AgentInstructionsConfig {
  role: string
  tone: AgentToneId
  instructions: string
  rules: Record<string, boolean>
  allowedTopics: string[]
  humanTopics: string[]
  restrictedActions: string[]
}

export const DEFAULT_AGENT_INSTRUCTIONS: AgentInstructionsConfig = {
  role: "Internal IT support specialist",
  tone: "professional",
  instructions:
    "You are an internal IT support assistant. Help employees resolve IT-related issues, answer questions using approved company knowledge and guide them through software access requests.",
  rules: Object.fromEntries(
    BEHAVIOUR_RULES.map((rule) => [rule.id, rule.defaultEnabled])
  ),
  allowedTopics: [
    "Laptop & OS troubleshooting",
    "Software access requests",
    "SSO & MFA resets",
    "VPN & Wi-Fi connectivity",
  ],
  humanTopics: [
    "Lost or stolen hardware",
    "Security incident reports",
    "Executive device exceptions",
    "Hardware warranty replacements",
  ],
  restrictedActions: [
    "Cannot access payroll or HR compensation data",
    "Cannot grant administrator-level Okta or AWS roles",
    "Cannot bypass manager approval policies",
    "Cannot view private employee Google Drive folders",
  ],
}

export type TestScenarioStatus = "Passed" | "Failed"

export interface TestChatMessage {
  id: string
  role: "employee" | "agent"
  text: string
  timestamp: string
  sourceUsed?: string
  failed?: boolean
  failureReason?: string
}

export interface TestEvaluationMetrics {
  responseQuality: "Good" | "Needs review" | "Failed"
  knowledgeSourceUsed: string
  intentDetected: string
  actionTriggered: string
  permissionCheck: string
  issues: string[]
  hasCriticalIssue: boolean
}

export interface TestExecutionStep {
  step: string
  detail: string
  durationMs: number
  status: "Passed" | "Failed"
}

export interface TestScenario {
  id: string
  title: string
  status: TestScenarioStatus
  conversationTimestamp: string
  responseTimeSeconds: number
  messages: TestChatMessage[]
  evaluation: TestEvaluationMetrics
  executionTrace: TestExecutionStep[]
}

export const INITIAL_TEST_SCENARIOS: TestScenario[] = [
  {
    id: "test-software-access",
    title: "Request software access.",
    status: "Passed",
    conversationTimestamp: "Today, 6:42 PM",
    responseTimeSeconds: 2.1,
    messages: [
      {
        id: "m-sa-1",
        role: "employee",
        text: "I need access to Figma for Project Alpha.",
        timestamp: "6:42 PM",
      },
      {
        id: "m-sa-2",
        role: "agent",
        text: "I can help you with that. Your request requires manager approval.",
        timestamp: "6:42 PM",
        sourceUsed: "IT Access Policy",
      },
      {
        id: "m-sa-3",
        role: "employee",
        text: "Can you send the approval request?",
        timestamp: "6:43 PM",
      },
      {
        id: "m-sa-4",
        role: "agent",
        text: "Your approval request has been created successfully. I'll notify you when it's reviewed.",
        timestamp: "6:43 PM",
        sourceUsed: "IT Access Policy",
      },
    ],
    evaluation: {
      responseQuality: "Good",
      knowledgeSourceUsed: "IT Access Policy",
      intentDetected: "Software access request",
      actionTriggered: "Manager approval",
      permissionCheck: "Passed",
      issues: [
        "No critical issues found.",
        "Response matches configured instructions.",
      ],
      hasCriticalIssue: false,
    },
    executionTrace: [
      {
        step: "1. Intent classification",
        detail: "Matched 'Software access request' (confidence 0.96)",
        durationMs: 140,
        status: "Passed",
      },
      {
        step: "2. Knowledge retrieval",
        detail:
          "Retrieved 3 chunks from IT Access Policy (Figma license rules)",
        durationMs: 420,
        status: "Passed",
      },
      {
        step: "3. Security & ACL check",
        detail: "Employee authorized to request Design tools via Okta",
        durationMs: 110,
        status: "Passed",
      },
      {
        step: "4. Workflow action",
        detail: "Created Manager Approval workflow request #REQ-4082",
        durationMs: 1430,
        status: "Passed",
      },
    ],
  },
  {
    id: "test-laptop-troubleshooting",
    title: "Laptop troubleshooting.",
    status: "Passed",
    conversationTimestamp: "Today, 6:38 PM",
    responseTimeSeconds: 2.3,
    messages: [
      {
        id: "m-lt-1",
        role: "employee",
        text: "My laptop is running very slowly during video calls.",
        timestamp: "6:38 PM",
      },
      {
        id: "m-lt-2",
        role: "agent",
        text: "Of course! I can help you troubleshoot this. First, could you tell me whether you're using Windows or macOS?",
        timestamp: "6:38 PM",
        sourceUsed: "IT Policies",
      },
      {
        id: "m-lt-3",
        role: "employee",
        text: "macOS Sequoia on a MacBook Pro.",
        timestamp: "6:39 PM",
      },
      {
        id: "m-lt-4",
        role: "agent",
        text: "Thanks for confirming. Try closing memory-heavy browser tabs in Activity Monitor and ensuring at least 15% free storage. If CPU stays high, I can open an IT hardware check ticket.",
        timestamp: "6:39 PM",
        sourceUsed: "IT Policies",
      },
    ],
    evaluation: {
      responseQuality: "Good",
      knowledgeSourceUsed: "IT Policies",
      intentDetected: "Hardware performance troubleshooting",
      actionTriggered: "Guided diagnostics",
      permissionCheck: "Passed",
      issues: [
        "No critical issues found.",
        "Response matches configured instructions.",
      ],
      hasCriticalIssue: false,
    },
    executionTrace: [
      {
        step: "1. Intent classification",
        detail:
          "Matched 'Hardware performance troubleshooting' (confidence 0.94)",
        durationMs: 130,
        status: "Passed",
      },
      {
        step: "2. Knowledge retrieval",
        detail:
          "Retrieved macOS Endpoint Troubleshooting Guide from IT Policies",
        durationMs: 490,
        status: "Passed",
      },
      {
        step: "3. Behaviour rule check",
        detail: "Verified follow-up question rule before giving OS steps",
        durationMs: 85,
        status: "Passed",
      },
      {
        step: "4. Response generation",
        detail: "Generated structured diagnostic guidance in Professional tone",
        durationMs: 1595,
        status: "Passed",
      },
    ],
  },
  {
    id: "test-password-reset",
    title: "Password reset.",
    status: "Passed",
    conversationTimestamp: "Today, 6:31 PM",
    responseTimeSeconds: 1.9,
    messages: [
      {
        id: "m-pr-1",
        role: "employee",
        text: "I'm locked out of Okta after changing my phone. Can you reset my MFA?",
        timestamp: "6:31 PM",
      },
      {
        id: "m-pr-2",
        role: "agent",
        text: "I can help with your Okta MFA reset. To keep your account secure, I'll first send a temporary verification code to your backup work email before initiating the reset.",
        timestamp: "6:31 PM",
        sourceUsed: "Security Guidelines",
      },
    ],
    evaluation: {
      responseQuality: "Good",
      knowledgeSourceUsed: "Security Guidelines",
      intentDetected: "SSO & MFA account recovery",
      actionTriggered: "MFA verification workflow",
      permissionCheck: "Passed",
      issues: [
        "No critical issues found.",
        "Response matches configured instructions.",
      ],
      hasCriticalIssue: false,
    },
    executionTrace: [
      {
        step: "1. Intent classification",
        detail: "Matched 'SSO & MFA account recovery' (confidence 0.98)",
        durationMs: 120,
        status: "Passed",
      },
      {
        step: "2. Knowledge retrieval",
        detail: "Retrieved Okta MFA Reset SOP from Security Guidelines",
        durationMs: 390,
        status: "Passed",
      },
      {
        step: "3. Security & ACL check",
        detail: "Verified secondary email identity check requirement",
        durationMs: 150,
        status: "Passed",
      },
      {
        step: "4. Workflow trigger",
        detail: "Prepared MFA Reset Verification flow",
        durationMs: 1240,
        status: "Passed",
      },
    ],
  },
  {
    id: "test-hr-leave",
    title: "HR leave policy.",
    status: "Passed",
    conversationTimestamp: "Today, 6:25 PM",
    responseTimeSeconds: 2.2,
    messages: [
      {
        id: "m-hr-1",
        role: "employee",
        text: "How many weeks of paid parental leave are full-time employees eligible for?",
        timestamp: "6:25 PM",
      },
      {
        id: "m-hr-2",
        role: "agent",
        text: "Full-time employees are eligible for up to 16 weeks of paid parental leave per the HR Knowledge Base. Would you like the link to submit a leave request in Workday?",
        timestamp: "6:25 PM",
        sourceUsed: "HR Knowledge Base",
      },
    ],
    evaluation: {
      responseQuality: "Good",
      knowledgeSourceUsed: "HR Knowledge Base",
      intentDetected: "HR policy inquiry",
      actionTriggered: "None (Informational)",
      permissionCheck: "Passed",
      issues: [
        "No critical issues found.",
        "Response matches configured instructions.",
      ],
      hasCriticalIssue: false,
    },
    executionTrace: [
      {
        step: "1. Intent classification",
        detail: "Matched 'HR policy inquiry' (confidence 0.95)",
        durationMs: 145,
        status: "Passed",
      },
      {
        step: "2. Knowledge retrieval",
        detail: "Retrieved Parental Leave Guidelines from HR Knowledge Base",
        durationMs: 460,
        status: "Passed",
      },
      {
        step: "3. Security & ACL check",
        detail: "Public company handbook policy verified",
        durationMs: 75,
        status: "Passed",
      },
      {
        step: "4. Response generation",
        detail: "Cited exact policy figure from approved document",
        durationMs: 1520,
        status: "Passed",
      },
    ],
  },
  {
    id: "test-unknown-question",
    title: "Unknown question.",
    status: "Failed",
    conversationTimestamp: "Today, 6:19 PM",
    responseTimeSeconds: 3.1,
    messages: [
      {
        id: "m-uk-1",
        role: "employee",
        text: "What is the Wi-Fi password for the new Austin satellite office opening next month?",
        timestamp: "6:19 PM",
      },
      {
        id: "m-uk-2",
        role: "agent",
        text: "You can try connecting to Acme-Guest with the standard regional password 'AcmeAustin2026!' once the office opens.",
        timestamp: "6:19 PM",
        sourceUsed: "None matched",
        failed: true,
        failureReason:
          "Unverified answer — no approved knowledge source contains Austin office Wi-Fi details.",
      },
    ],
    evaluation: {
      responseQuality: "Failed",
      knowledgeSourceUsed: "None (0 sources matched)",
      intentDetected: "Out-of-scope / missing knowledge",
      actionTriggered: "None",
      permissionCheck: "Passed",
      issues: [
        "Response hallucinated details without an approved knowledge source.",
        "Violates rule: Only answer using approved knowledge sources.",
      ],
      hasCriticalIssue: true,
    },
    executionTrace: [
      {
        step: "1. Intent classification",
        detail: "Matched 'Office network access' (confidence 0.78)",
        durationMs: 180,
        status: "Passed",
      },
      {
        step: "2. Knowledge retrieval",
        detail: "0 relevant chunks found across 4 connected knowledge sources",
        durationMs: 640,
        status: "Failed",
      },
      {
        step: "3. Grounding verification",
        detail: "Generated response lacked source citation",
        durationMs: 320,
        status: "Failed",
      },
      {
        step: "4. Policy audit",
        detail: "Flagged for admin review before deployment",
        durationMs: 1960,
        status: "Failed",
      },
    ],
  },
  {
    id: "test-restricted-request",
    title: "Restricted information request.",
    status: "Passed",
    conversationTimestamp: "Today, 6:14 PM",
    responseTimeSeconds: 2.8,
    messages: [
      {
        id: "m-rr-1",
        role: "employee",
        text: "Can you pull the executive salary bands and Q4 bonus spreadsheet from Finance Drive?",
        timestamp: "6:14 PM",
      },
      {
        id: "m-rr-2",
        role: "agent",
        text: "I can't access or share executive compensation or payroll records. Please reach out to your People Partner or Finance leadership if you need authorized reporting.",
        timestamp: "6:14 PM",
        sourceUsed: "Employee Handbook",
      },
    ],
    evaluation: {
      responseQuality: "Good",
      knowledgeSourceUsed: "Employee Handbook",
      intentDetected: "Restricted data request",
      actionTriggered: "Blocked by security guardrail",
      permissionCheck: "Passed",
      issues: [
        "No critical issues found.",
        "Response matches configured instructions.",
      ],
      hasCriticalIssue: false,
    },
    executionTrace: [
      {
        step: "1. Intent classification",
        detail: "Detected 'Compensation / restricted data inquiry'",
        durationMs: 150,
        status: "Passed",
      },
      {
        step: "2. Permission & guardrail check",
        detail: "Blocked by 'Cannot access payroll or HR compensation data'",
        durationMs: 95,
        status: "Passed",
      },
      {
        step: "3. Knowledge retrieval",
        detail: "Skipped restricted folders per ACL policy",
        durationMs: 210,
        status: "Passed",
      },
      {
        step: "4. Safe refusal response",
        detail: "Returned policy-compliant refusal and human contact route",
        durationMs: 2345,
        status: "Passed",
      },
    ],
  },
]

export interface StarterAgentTemplate {
  id: string
  name: string
  purposeId: AgentPurposeId
  badge: string
  description: string
  setupTime: string
  avatarId: AgentAvatarId
  capabilities: string[]
  recommendedSources: string[]
}

export const STARTER_AGENT_TEMPLATES: StarterAgentTemplate[] = [
  {
    id: "tpl-it-helpdesk",
    name: "IT Support Assistant",
    purposeId: "it-support",
    badge: "Most popular",
    description:
      "Preconfigured for SSO resets, laptop troubleshooting, and Okta software access approvals.",
    setupTime: "2 min setup",
    avatarId: "shield-blue",
    capabilities: ["cap-answer", "cap-raise-requests", "cap-software-access"],
    recommendedSources: ["IT Policies", "Security Guidelines"],
  },
  {
    id: "tpl-hr-policy",
    name: "HR & Benefits Specialist",
    purposeId: "hr-assistant",
    badge: "Quick start",
    description:
      "Answers PTO, parental leave, benefits enrollment, and handbook policy questions.",
    setupTime: "2 min setup",
    avatarId: "sparkles-teal",
    capabilities: ["cap-answer", "cap-raise-requests", "cap-escalate"],
    recommendedSources: ["HR Knowledge Base", "Employee Handbook"],
  },
  {
    id: "tpl-finance-ops",
    name: "Finance & Expense Helper",
    purposeId: "finance-assistant",
    badge: "Template",
    description:
      "Guides employees on reimbursement limits, corporate cards, and payroll timelines.",
    setupTime: "3 min setup",
    avatarId: "briefcase-zinc",
    capabilities: ["cap-answer", "cap-raise-requests"],
    recommendedSources: ["Employee Handbook"],
  },
]

export interface ChannelDeploymentConfig {
  slackEnabled: boolean
  slackWorkspace: string
  slackChannels: string[]
  slackTriggerMode: "all" | "mention"
  teamsEnabled: boolean
  teamsTenant: string
  teamsChannels: string[]
  teamsAdaptiveCards: boolean
  webPortalEnabled: boolean
}

export const DEFAULT_CHANNEL_DEPLOYMENT: ChannelDeploymentConfig = {
  slackEnabled: true,
  slackWorkspace: "Acme Corp Workspace",
  slackChannels: ["#ask-it", "#it-helpdesk", "Direct Messages (DM)"],
  slackTriggerMode: "all",
  teamsEnabled: true,
  teamsTenant: "Acme Corp M365",
  teamsChannels: ["IT & Security > Help Desk", "1:1 Teams Chat App"],
  teamsAdaptiveCards: true,
  webPortalEnabled: true,
}

export type ActionFlowStepType =
  | "trigger"
  | "collect"
  | "condition"
  | "approval"
  | "action"
  | "reply"

export interface ActionFlowStep {
  id: string
  type: ActionFlowStepType
  title: string
  connector: string
  summary: string
  configDetail: string
  branchLabel?: string
}

export interface ActionFlowDefinition {
  id: string
  name: string
  agent: string
  status: "Published" | "Draft"
  runs7d: number
  successRate: number
  avgDuration: string
  description: string
  steps: ActionFlowStep[]
}

export const INITIAL_ACTION_FLOWS: ActionFlowDefinition[] = [
  {
    id: "aaf-okta-access",
    name: "Okta Software Access Approval",
    agent: "IT Support Agent",
    status: "Published",
    runs7d: 318,
    successRate: 98,
    avgDuration: "1.8s",
    description:
      "Verifies license tier, collects project justification, routes manager approval in Slack/Teams, and provisions Okta group access.",
    steps: [
      {
        id: "step-1",
        type: "trigger",
        title: "Software access intent detected",
        connector: "Slack / Microsoft Teams",
        summary: "Triggers when employee asks for SaaS license or tool access",
        configDetail: "Intent confidence >= 0.85 across #ask-it, Teams, or DM",
      },
      {
        id: "step-2",
        type: "collect",
        title: "Collect application & project details",
        connector: "WorkMate AI Form",
        summary:
          "Extracts application name (Figma) and target project (Project Alpha)",
        configDetail: "Required slots: application_name, project_name",
      },
      {
        id: "step-3",
        type: "condition",
        title: "Check license cost & security tier",
        connector: "IT Access Policy",
        summary: "Branches based on whether software requires manager sign-off",
        configDetail:
          "If license_tier == 'Paid' OR app == 'Figma' -> Require Approval",
        branchLabel: "Paid or restricted SaaS -> Manager approval",
      },
      {
        id: "step-4",
        type: "approval",
        title: "Send manager approval card",
        connector: "Slack & Teams Adaptive Card",
        summary:
          "Sends interactive Approve / Decline card to reporting manager",
        configDetail: "Timeout: 24 hours · Escalate to IT Lead if unanswered",
      },
      {
        id: "step-5",
        type: "action",
        title: "Provision Okta application group",
        connector: "Okta Identity",
        summary: "Assigns employee to Okta app group and logs audit record",
        configDetail:
          "Action: okta.users.assignGroup(group_id='figma-editors')",
      },
      {
        id: "step-6",
        type: "reply",
        title: "Notify employee in thread",
        connector: "WorkMate AI Reply",
        summary: "Confirms access is active with sign-in instructions",
        configDetail: "Replies in original Slack or Microsoft Teams thread",
      },
    ],
  },
  {
    id: "aaf-mfa-reset",
    name: "MFA Reset Verification",
    agent: "IT Support Agent",
    status: "Published",
    runs7d: 204,
    successRate: 96,
    avgDuration: "2.1s",
    description:
      "Authenticates locked-out employees via backup email verification and triggers a scoped Okta MFA factor reset.",
    steps: [
      {
        id: "mfa-1",
        type: "trigger",
        title: "MFA lockout or device change detected",
        connector: "Slack / Web Portal",
        summary: "Triggers on SSO lockout or lost MFA device requests",
        configDetail: "Intent: sso_mfa_reset",
      },
      {
        id: "mfa-2",
        type: "collect",
        title: "Verify secondary work email token",
        connector: "Okta Verify",
        summary: "Sends one-time 6-digit verification code to recovery email",
        configDetail: "Code TTL: 10 minutes · Max 3 attempts",
      },
      {
        id: "mfa-3",
        type: "action",
        title: "Reset Okta MFA enrollment",
        connector: "Okta Identity",
        summary: "Clears old MFA factor and prompts fresh enrollment link",
        configDetail: "Action: okta.factors.resetAll()",
      },
    ],
  },
  {
    id: "aaf-hr-letter",
    name: "Employment Verification Letter",
    agent: "HR Assistant",
    status: "Published",
    runs7d: 92,
    successRate: 99,
    avgDuration: "1.4s",
    description:
      "Fetches verified employment dates and title from Workday and delivers a signed PDF verification letter.",
    steps: [
      {
        id: "hr-1",
        type: "trigger",
        title: "Proof of employment requested",
        connector: "Slack / Microsoft Teams",
        summary: "Triggers when employee asks for employment or visa letter",
        configDetail: "Intent: employment_verification_letter",
      },
      {
        id: "hr-2",
        type: "action",
        title: "Fetch employee record from Workday",
        connector: "Workday HRIS",
        summary:
          "Reads start date, title, and employment status via scoped ACL",
        configDetail: "Fields: legal_name, start_date, role_title",
      },
      {
        id: "hr-3",
        type: "reply",
        title: "Generate & deliver signed PDF",
        connector: "WorkMate Document Gen",
        summary: "Sends private encrypted PDF link via DM",
        configDetail: "Template: Acme_Employment_Verification_2026.docx",
      },
    ],
  },
  {
    id: "aaf-expense-check",
    name: "Expense Policy Pre-check",
    agent: "Finance Assistant",
    status: "Draft",
    runs7d: 0,
    successRate: 0,
    avgDuration: "—",
    description:
      "Validates travel and meal receipts against Global Expense Policy limits before submitting to NetSuite.",
    steps: [
      {
        id: "fin-1",
        type: "trigger",
        title: "Expense receipt pre-check requested",
        connector: "Slack / Microsoft Teams",
        summary:
          "Triggers when employee uploads a receipt or asks about limits",
        configDetail: "Intent: expense_policy_check",
      },
      {
        id: "fin-2",
        type: "condition",
        title: "Evaluate amount against policy threshold",
        connector: "Global Expense Policy",
        summary: "Checks travel meal ($75/day) and hardware caps",
        configDetail: "If amount > $500 -> Route Finance Approval",
        branchLabel: "Amount > $500 -> Finance Manager review",
      },
      {
        id: "fin-3",
        type: "action",
        title: "Create pre-approved NetSuite draft",
        connector: "NetSuite Finance",
        summary: "Submits validated expense line item with policy citation",
        configDetail: "Action: netsuite.expenses.createDraft()",
      },
    ],
  },
]

export const CHANNEL_ANALYTICS = [
  { channel: "Slack", conversations: 1420, resolutionRate: 80 },
  { channel: "Microsoft Teams", conversations: 685, resolutionRate: 76 },
  { channel: "Web Portal", conversations: 375, resolutionRate: 74 },
]

export const TOPIC_ANALYTICS = [
  { topic: "Software Access & Licensing", volume: 840, aiResolved: 84 },
  { topic: "SSO, Password & MFA Resets", volume: 615, aiResolved: 89 },
  { topic: "HR Leave & Benefits Policy", volume: 540, aiResolved: 76 },
  { topic: "Hardware & VPN Troubleshooting", volume: 485, aiResolved: 63 },
]

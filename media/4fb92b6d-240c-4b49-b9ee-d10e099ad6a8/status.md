# Status


## App
- Phoenix Behavioral Healthcare Medical Records Intake System (React + Vite)
- Login currently bypassed (stage set to 'main' and default user set).

## Production blockers previously addressed
- Removed visible test credentials from LoginScreen.
- Removed Test Scanner tab and related imports.

## Pending for full launch
- Re-enable authentication (prefer OIDC / real identity provider) and remove auth bypass.
- Replace localStorage-based auth + audit logging with real identity + persistent audit trail.
- Verify AgentChat is pointed at a real, public agent (current AGENT_ID in code may not match existing agents).
- Validate all workflows (lint + health check) and resolve dynamic inputs/credentials.
- Confirm Availity integration approach (official API access vs assisted/manual tracking).
- Hardening: error handling, access control, PHI safeguards (no PHI in console logs).

## Workspace DNA discovered
### Projects
- Medical Records Intake: ACuwFdiVnTyknrmj
- Team Directory: BGexVH4WWFzKRHgp
- Routing Rules & Logic: mKGafk4dCPYaqCoD
- Analytics & Metrics: BAweoikS7a1pRZYk
- Document Repository: QfxxwB95RwhnnuCT
- BH Denial & Audit Management: 5xXyWQXNja1XosCw

### Automations (existing)
- Scanner Email → Auto-Process: 01KGPP44Z7GKC1QH9E02NX0VCE
- Scanner → Dropbox/Drive Auto-Ingest: 01KGPNXYA4J5QQKKK19F5995JC (needs Google Drive credential + dynamic inputs)
- Availity Medical Records Sync: 01KFYAFHQ1DMJYDHEN7ZDR9KT0 (placeholder API call; needs real auth/endpoint)
- Smart Medical Records Routing: 01KET1RCEKBR0MCE890JW05JPX
- Smart Routing & Email Notifications: 01KFYAGKE2KQKW1Y11N96D9VVW
- Overdue Escalation & SMS Alerts: 01KFYAHQD7NE2ZSGVCMXHFTQKQ
- Submission Tracking & Audit Log: 01KFYAJ158CA7AGWJNV90C4CKC
- Auto-Route When Team Member Out: 01KF7F93YZ196A561TMZSYVKHE

### Known workflow issues to fix
- Some triggers/actions reference unknown piece IDs (example: google-drive/new_fileV2).
- Some custom field values look like raw option strings instead of Select objects.
- Schedule triggers use dynamic inputs but are set as plain strings (needs resolution).

## API Gateway
- Project nodes CRUD endpoints exist under /api/taskade/projects/{projectId}/nodes
- Public agent conversation endpoints exist for multiple agents under /api/taskade/agents/{agentId}/public-conversations


## Navigation structure (App.tsx)
Two-tab layout in header:
- Tab 1 "Mail & Document Routing" (amber, non-PHI): Dashboard, Internal Routing, Smart Routing, Documents, Workflows
- Tab 2 "Medical Records & PHI" (rose, PHI-protected): Intake Records, Insurance Portals (Availity), Analytics, Team
  - PHI warning banner renders below header when Tab 2 is active
  - Sub-nav buttons turn rose-colored in PHI tab

## User requests
- Wants external hosting + fully live.
- Wants EVE to create integrations/automations from their descriptions (no manual wiring).
- Insurance portals (Availity) moved to PHI tab.
- Bidirectional routing implemented (both systems).

## Bidirectional Routing (implemented 2025-04-05)
### System 1: Smart Routing Rules (RoutingManager / IntelligentRoutingPage)
- routingStore.ts: added loadFromBackend, async addRule/updateRule/deleteRule
- Rules serialized as JSON into /attributes/note of Routing Rules project (mKGafk4dCPYaqCoD)
- /text = human-readable label; /attributes/note = full JSON rule
- nodeIdMap tracks rule.id → Taskade node id for PATCH/DELETE
- On mount: loads from backend; if empty, seeds default rules
- Sync status indicator added to IntelligentRoutingPage header
- RoutingManager now calls store mutations directly (onUpdateRules removed)
- routingAPI in taskade-api.ts expanded with create/update/delete

### System 2: Live Routing Flowchart (FlowchartView)
- Already reads from ACuwFdiVnTyknrmj every 5 seconds (bidirectional read)
- Added routeRecord() function: PATCHes rec05 (status→opt-assigned) + rec06 (assignedTo name)
- Expanded record card now shows destination dropdown + Route button
- Routed records show green "Routed to [name]" confirmation
- Settings button in sidebar still a dead link (not yet built)

### System 3: Insurance Portal Rules (AvailityRouting)
- New InsurancePortalRule type with: payer, documentType, department, submissionMethod, action, SLA, dual-review flag, notes
- New portalRoutingStore.ts with full bidirectional sync to Routing Rules project (mKGafk4dCPYaqCoD)
  - Tagged with [portal] prefix in /text to distinguish from standard routing rules
  - JSON serialized with __type marker in /attributes/note
- 10 default rules seeded covering: Anthem, UHC, Aetna, Medicare, Medicaid, wildcard EOB
- AvailityRouting rebuilt as two-tab component:
  - Records tab: matches each record to best payer+doctype rule, shows action/method/SLA/dual-review badges
  - Portal Rules tab: full CRUD manager with stats row, expand-for-notes, toggle enabled
- portalRulesAPI added to taskade-api.ts (create/update/delete/getAll with [portal] tag filter)

### SLA Monitoring (implemented 2025-04-05)
- useSlaMonitor hook: polls ACuwFdiVnTyknrmj intake records every 60s, cross-references portal rules
  - Payer normalisation map (anthem→Anthem Blue Cross, uhc→UnitedHealthcare etc.)
  - Status: breached (past), critical (≤25% remaining), warning (≤50%), ok
  - Skips terminal records (opt-complete, opt-assigned)
- SlaMonitorContext: single provider in App.tsx — sidebar + header share one instance
- SlaAlertStrip: dismissible header strip showing breach count; expandable record detail grid
  - "View Portal" button navigates to PHI → Insurance Portals tab
- SlaSidebarBadge: red/orange badge on "Insurance Portals" sidebar nav item
- SlaDashboard: full SLA breakdown panel with 4 stat cards, filter chips, per-record SLA detail rows
  - Shows time remaining, deadline, submission method, dual-review flag, staff notes
- AvailityRouting: now has 3 tabs — Pending Records | SLA Monitor | Portal Rules
  - SLA Monitor tab highlighted red/orange when urgent records exist

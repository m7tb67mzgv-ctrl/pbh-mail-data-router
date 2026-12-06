import { useMemo, useState } from 'react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { ROLE_PERMISSIONS, ROLE_METADATA } from '@/types/user';
import type { Permission, User, UserRole } from '@/types/user';
import type { PermissionsAPI } from '@/hooks/usePermissions';
import { cn } from '@/lib/utils';

const PERMISSION_LABELS: Record<Permission, string> = {
  'view:dashboard': 'Dashboard',
  'view:assistant': 'AI assistant',
  'view:routingRules': 'Routing rules',
  'view:smartRouting': 'Smart routing',
  'view:documents': 'Documents',
  'view:workflows': 'Workflows',
  'view:export': 'Export area',
  'view:settings': 'Settings',
  'view:records': 'Intake records',
  'view:insurancePortals': 'Insurance portals',
  'view:analytics': 'Analytics',
  'view:team': 'Team directory',
  'action:editRoutingRules': 'Edit routing rules',
  'action:manageUsers': 'Manage users',
  'action:viewActivityLog': 'View activity log',
  'action:exportData': 'Export data',
  'action:editSettings': 'Edit settings',
  'action:accessPhi': 'Access PHI area',
  'action:triggerAutomations': 'Trigger automations',
};

const PERMISSIONS = Object.keys(PERMISSION_LABELS) as Permission[];
const ROLES: UserRole[] = ['CEO', 'Executive', 'Manager', 'Staff'];

function AccessMark({ allowed }: { allowed: boolean }) {
  const Icon = allowed ? CheckCircle2 : XCircle;
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', allowed ? 'text-emerald-300' : 'text-white/45')}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      {allowed ? 'Allowed' : 'Blocked'}
    </span>
  );
}

export function PermissionDiagnostics({ user, permissions }: { user: User; permissions: PermissionsAPI }) {
  const [compareRole, setCompareRole] = useState<UserRole>(user.role);
  const liveAllowed = useMemo(() => PERMISSIONS.filter(permission => permissions.can(permission)).length, [permissions]);
  const matrixAllowed = ROLE_PERMISSIONS[compareRole].length;
  const mismatches = PERMISSIONS.filter(permission =>
    permissions.can(permission) !== ROLE_PERMISSIONS[user.role].includes(permission)
  );

  return (
    <section className="space-y-5" aria-labelledby="permission-diagnostics-title">
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-white/[0.03] to-transparent p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-2.5 text-amber-300">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h4 id="permission-diagnostics-title" className="font-semibold text-white">Live permission check</h4>
              <p className="mt-1 text-sm text-white/55">Checks the permission decisions used by this app for your current session.</p>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm">
            <span className="text-white/45">Signed-in role</span>
            <span className="ml-2 font-semibold text-white">{ROLE_METADATA[user.role].label}</span>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-black/15 p-3">
            <p className="text-xs text-white/45">Live permissions</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-white">{liveAllowed}<span className="text-sm font-normal text-white/40"> / {PERMISSIONS.length}</span></p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/15 p-3">
            <p className="text-xs text-white/45">Role matrix comparison</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-white">{matrixAllowed}<span className="text-sm font-normal text-white/40"> / {PERMISSIONS.length}</span></p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/15 p-3">
            <p className="text-xs text-white/45">Hook vs role matrix</p>
            <p className={cn('mt-1 text-sm font-semibold', mismatches.length === 0 ? 'text-emerald-300' : 'text-rose-300')}>
              {mismatches.length === 0 ? 'All checks match' : `${mismatches.length} mismatch${mismatches.length === 1 ? '' : 'es'}`}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-white">Permission details</h4>
          <p className="mt-1 text-xs text-white/45">The comparison role is a reference only; it does not switch your session.</p>
        </div>
        <label className="flex items-center gap-2 text-xs text-white/60">
          Compare role
          <select
            value={compareRole}
            onChange={event => setCompareRole(event.target.value as UserRole)}
            className="min-h-11 rounded-lg border border-white/15 bg-slate-900 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400/60"
          >
            {ROLES.map(role => <option key={role} value={role}>{ROLE_METADATA[role].label}</option>)}
          </select>
        </label>
      </div>

      <div className="space-y-2">
        {PERMISSIONS.map(permission => {
          const live = permissions.can(permission);
          const expected = ROLE_PERMISSIONS[compareRole].includes(permission);
          const isCurrentRole = compareRole === user.role;
          return (
            <div key={permission} className="grid gap-2 rounded-xl border border-white/8 bg-white/[0.025] px-4 py-3 sm:grid-cols-[minmax(0,1fr)_150px_150px] sm:items-center">
              <span className="min-w-0 text-sm text-white/85">{PERMISSION_LABELS[permission]}</span>
              <div className="flex items-center justify-between gap-2 sm:block">
                <span className="text-xs text-white/40">Current session</span>
                <AccessMark allowed={live} />
              </div>
              <div className="flex items-center justify-between gap-2 sm:block">
                <span className="text-xs text-white/40">{isCurrentRole ? 'Role matrix' : `${compareRole} reference`}</span>
                <AccessMark allowed={expected} />
              </div>
            </div>
          );
        })}
      </div>

      <p className="rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-xs leading-relaxed text-white/45">
        This panel verifies app-side visibility and action checks only. It does not test server-side data access or replace workspace security controls.
      </p>
    </section>
  );
}

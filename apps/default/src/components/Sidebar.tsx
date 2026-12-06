import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Activity,
  Route,
  FolderOpen,
  Zap,
  FileText,
  Send,
  BarChart3,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  Mail,
  LogOut,
  FileJson,
  BotMessageSquare,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { SlaSidebarBadge } from './SlaAlertPanel';
import { PhoenixLogo } from './PhoenixLogo';
import type { User, Permission } from '../types/user';
import { usePermissions } from '../hooks/usePermissions';

// ── Types ──────────────────────────────────────────────────────────────────────

export type GeneralView = 'dashboard' | 'flowchart' | 'routing' | 'docs' | 'workflows' | 'export' | 'settings' | 'assistant';
export type PhiView     = 'records' | 'availity' | 'analytics' | 'team';
export type ActiveTab   = 'general' | 'phi';

interface SidebarProps {
  activeTab:        ActiveTab;
  generalView:      GeneralView;
  phiView:          PhiView;
  currentUser?:     User | null;
  onTabChange:      (tab: ActiveTab) => void;
  onGeneralNav:     (view: GeneralView) => void;
  onPhiNav:         (view: PhiView) => void;
  onLogout:         () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
}

// ── Nav item definitions ───────────────────────────────────────────────────────

interface NavItem {
  id:          string;
  label:       string;
  icon:        React.ElementType;
  phi?:        boolean;
  permission?: Permission;  // required permission to show this item
}

const GENERAL_NAV: NavItem[] = [
  { id: 'dashboard',  label: 'Dashboard',     icon: LayoutDashboard, permission: 'view:dashboard'    },
  { id: 'assistant',  label: 'AI Assistant',  icon: BotMessageSquare, permission: 'view:assistant'   },
  { id: 'flowchart',  label: 'Routing Rules', icon: Activity,         permission: 'view:routingRules' },
  { id: 'routing',    label: 'Smart Routing', icon: Route,            permission: 'view:smartRouting' },
  { id: 'docs',       label: 'Documents',     icon: FolderOpen,       permission: 'view:documents'    },
  { id: 'workflows',  label: 'Workflows',     icon: Zap,              permission: 'view:workflows'    },
  { id: 'export',     label: 'Export',        icon: FileJson,         permission: 'action:exportData' },
];

const PHI_NAV: NavItem[] = [
  { id: 'records',   label: 'Intake Records',    icon: FileText,  phi: true, permission: 'view:records'          },
  { id: 'availity',  label: 'Insurance Portals', icon: Send,      phi: true, permission: 'view:insurancePortals' },
  { id: 'analytics', label: 'Analytics',         icon: BarChart3, phi: true, permission: 'view:analytics'        },
  { id: 'team',      label: 'Team',              icon: Users,     phi: true, permission: 'view:team'             },
];

// ── Tooltip wrapper ────────────────────────────────────────────────────────────

function SidebarTooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="relative group/tip flex items-center">
      {children}
      <div className="
        absolute left-full ml-3 z-50
        px-2.5 py-1.5 rounded-lg whitespace-nowrap
        bg-slate-800 border border-slate-700 shadow-xl
        text-xs font-medium text-white
        pointer-events-none
        opacity-0 scale-95 translate-x-1
        group-hover/tip:opacity-100 group-hover/tip:scale-100 group-hover/tip:translate-x-0
        transition-all duration-150 ease-out
      ">
        {label}
        {/* Arrow */}
        <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
      </div>
    </div>
  );
}

// ── Main Sidebar ───────────────────────────────────────────────────────────────

export function Sidebar({
  activeTab,
  generalView,
  phiView,
  currentUser,
  onTabChange,
  onGeneralNav,
  onPhiNav,
  onLogout,
  onCollapsedChange,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const perms = usePermissions(currentUser ?? null);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    onCollapsedChange?.(next);
  };

  const currentView = activeTab === 'general' ? generalView : phiView;
  const navItems    = activeTab === 'general' ? GENERAL_NAV : PHI_NAV;

  const handleNav = (id: string) => {
    if (activeTab === 'general') onGeneralNav(id as GeneralView);
    else                         onPhiNav(id as PhiView);
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="
        relative shrink-0 flex flex-col
        bg-black/30 backdrop-blur-xl
        border-r border-amber-900/30
        h-screen sticky top-0
        overflow-visible z-30
      "
    >
      {/* ── Logo area ── */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-5 border-b border-amber-900/30 shrink-0',
        collapsed && 'justify-center px-0'
      )}>
        <PhoenixLogo variant="icon" size="w-11 h-11" alt="Phoenix" />
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <p className="text-xs font-semibold text-white uppercase tracking-widest leading-tight">
                Med Records
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Intake System</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Tab switcher ── */}
      <div className={cn(
        'flex gap-1 px-3 py-3 border-b border-amber-900/30 shrink-0',
        collapsed ? 'flex-col items-center px-2' : 'flex-row'
      )}>
        {collapsed ? (
          <>
            <SidebarTooltip label="Mail & Document Routing">
              <button
                onClick={() => onTabChange('general')}
                aria-label="Switch to General tab"
                className={cn(
                  'w-10 h-9 rounded-lg flex items-center justify-center transition-all',
                  activeTab === 'general'
                    ? 'bg-amber-500/25 text-amber-400 border border-amber-500/35'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
                )}
              >
                <Mail className="w-4 h-4" />
              </button>
            </SidebarTooltip>
            <SidebarTooltip label="Medical Records & PHI">
              <button
                onClick={() => onTabChange('phi')}
                aria-label="Switch to PHI tab"
                className={cn(
                  'w-10 h-9 rounded-lg flex items-center justify-center transition-all',
                  activeTab === 'phi'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
                )}
              >
                <Shield className="w-4 h-4" />
              </button>
            </SidebarTooltip>
          </>
        ) : (
          <>
            <button
              onClick={() => onTabChange('general')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all',
                activeTab === 'general'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
              )}
            >
              <Mail className="w-4 h-4" />
              General
            </button>
            <button
              onClick={() => onTabChange('phi')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all',
                activeTab === 'phi'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
              )}
            >
              <Shield className="w-4 h-4" />
              PHI
            </button>
          </>
        )}
      </div>

      {/* ── Nav section label ── */}
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="px-4 pt-4 pb-1"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              {activeTab === 'general' ? 'Navigation' : 'PHI Section'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Nav items ── */}
      <nav className={cn('flex-1 overflow-y-auto py-2', collapsed ? 'px-2' : 'px-3')}>
        <div className="space-y-0.5">
          {navItems.map(item => {
            // Hide item if the user lacks the required permission
            if (item.permission && !perms.can(item.permission)) return null;

            const isActive = currentView === item.id;
            const Icon     = item.icon;

            const btn = (
              <div className="relative">
                {/* Left-edge accent bar */}
                {isActive && !collapsed && (
                  <motion.div
                    layoutId="nav-accent-bar"
                    className={cn(
                      'absolute left-0 top-1/2 -translate-y-1/2 w-0.5 rounded-full',
                      item.phi ? 'bg-rose-400' : 'bg-amber-400'
                    )}
                    style={{ height: '60%' }}
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0 }}
                    transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  />
                )}
              <button
                onClick={() => handleNav(item.id)}
                aria-label={item.label}
                className={cn(
                  'w-full flex items-center gap-3 rounded-xl transition-all duration-150',
                  collapsed ? 'justify-center p-3' : 'px-3.5 py-3',
                  isActive
                    ? item.phi
                      ? 'bg-rose-500/18 text-rose-300 border border-rose-500/28'
                      : 'bg-amber-500/18 text-amber-400 border border-amber-500/28'
                    : 'text-slate-400 border border-transparent hover:text-white hover:bg-white/[0.04] hover:border-white/8'
                )}
              >
                <Icon className={cn(
                  'shrink-0 transition-colors',
                  collapsed ? 'w-5 h-5' : 'w-5 h-5',
                  isActive
                    ? item.phi ? 'text-rose-400' : 'text-amber-400'
                    : 'text-slate-500 group-hover:text-slate-300'
                )} />

                <AnimatePresence initial={false}>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.18 }}
                      className="text-[15px] font-medium truncate overflow-hidden whitespace-nowrap flex-1"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* SLA badge for Insurance Portals */}
                {item.id === 'availity' && !collapsed && <SlaSidebarBadge />}

                {/* AI badge for Workspace Assistant */}
                {item.id === 'assistant' && !collapsed && !isActive && (
                  <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30 tracking-wide">
                    AI
                  </span>
                )}

                {/* Active indicator dot — hidden when SLA badge is showing */}
                {isActive && !collapsed && item.id !== 'availity' && (
                  <motion.div
                    layoutId="active-dot"
                    className={cn(
                      'ml-auto w-1.5 h-1.5 rounded-full shrink-0',
                      item.phi ? 'bg-rose-400' : 'bg-amber-400'
                    )}
                  />
                )}
              </button>
              </div>
            );

            return collapsed ? (
              <SidebarTooltip key={item.id} label={item.label}>
                {btn}
              </SidebarTooltip>
            ) : (
              <div key={item.id}>{btn}</div>
            );
          })}
        </div>

        {/* ── Divider ── */}
        <div className="my-3 border-t border-amber-900/20" />

        {/* Settings item */}
        {(() => {
          if (!perms.can('view:settings')) return null;

          const isSettingsActive = activeTab === 'general' && generalView === 'settings';
          const settingsBtn = (
            <div className="relative">
              {isSettingsActive && !collapsed && (
                <motion.div
                  layoutId="nav-accent-bar"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 rounded-full bg-amber-400"
                  style={{ height: '60%' }}
                  initial={{ opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  exit={{ opacity: 0, scaleY: 0 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                />
              )}
            <button
              onClick={() => { onTabChange('general'); onGeneralNav('settings' as GeneralView); }}
              aria-label="Open Settings"
              className={cn(
                'w-full flex items-center gap-3 rounded-xl transition-all duration-150',
                collapsed ? 'justify-center p-3' : 'px-3.5 py-3',
                isSettingsActive
                  ? 'bg-amber-500/18 text-amber-400 border border-amber-500/28'
                  : 'text-slate-400 border border-transparent hover:text-white hover:bg-white/[0.04] hover:border-white/8'
              )}
            >
              <Settings className={cn(
                'shrink-0 transition-colors',
                'w-5 h-5',
                isSettingsActive ? 'text-amber-400' : 'text-slate-500'
              )} />
              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.18 }}
                    className="text-[15px] font-medium truncate overflow-hidden whitespace-nowrap flex-1"
                  >
                    Settings
                  </motion.span>
                )}
              </AnimatePresence>
              {isSettingsActive && !collapsed && (
                <motion.div
                  layoutId="active-dot"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"
                />
              )}
            </button>
            </div>
          );
          return collapsed
            ? <SidebarTooltip label="Settings">{settingsBtn}</SidebarTooltip>
            : settingsBtn;
        })()}
      </nav>

      {/* ── User + logout ── */}
      <div className={cn(
        'border-t border-amber-900/30 shrink-0 py-3',
        collapsed ? 'px-2' : 'px-3'
      )}>
        {collapsed ? (
          <SidebarTooltip label="Logout">
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center p-3 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </SidebarTooltip>
        ) : (
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all group"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              className="text-[15px] font-medium truncate overflow-hidden whitespace-nowrap"
            >
              Logout
            </motion.span>
          </button>
        )}
      </div>

      {/* ── Collapse toggle ── */}
      <button
        onClick={toggle}
        className="
          absolute -right-3 top-20
          w-6 h-6 rounded-full
          bg-slate-800 border border-amber-900/40
          flex items-center justify-center
          text-slate-400 hover:text-white
          shadow-lg shadow-black/40
          transition-colors z-50
        "
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed
          ? <ChevronRight className="w-3 h-3" />
          : <ChevronLeft  className="w-3 h-3" />
        }
      </button>
    </motion.aside>
  );
}

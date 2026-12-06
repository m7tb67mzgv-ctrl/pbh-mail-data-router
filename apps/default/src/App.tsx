import { useState, useCallback } from 'react';
import './lib/PHOENIX-MIGRATION-PACKAGE';
import { LoginScreen } from './components/LoginScreen';
import { TrainingPage } from './components/TrainingPage';
import { AcknowledgmentPage } from './components/AcknowledgmentPage';
import { Dashboard } from './components/Dashboard';
import { FlowchartView } from './components/FlowchartView';
import { RecordsPanel } from './components/RecordsPanel';
import { TeamPanel } from './components/TeamPanel';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { DocumentRepository } from './components/DocumentRepository';
import { AvailityRouting } from './components/AvailityRouting';
import { AgentChat } from './components/AgentChat';
import { WorkflowMonitor } from './components/WorkflowMonitor';
import { AutomationHealthDashboard } from './components/AutomationHealthDashboard';
import { IntelligentRoutingPage } from './components/IntelligentRoutingPage';
import { Sidebar } from './components/Sidebar';
import { ExportPanel } from './components/ExportPanel';
import { NotificationBell } from './components/NotificationBell';
import { SlaAlertStrip } from './components/SlaAlertPanel';
import { SettingsPage } from './components/SettingsPage';
import type { ActiveTab, GeneralView, PhiView } from './components/Sidebar';

import { SlaMonitorContext } from './context/SlaMonitorContext';
import { NavigationContext, useNavigationProvider } from './context/NavigationContext';
import { useSlaMonitor } from './hooks/useSlaMonitor';
import { usePortalRoutingStore } from './stores/portalRoutingStore';
import { useFontSize } from './hooks/useFontSize';
import { useSettingsStore } from './stores/settingsStore';

import { Shield } from 'lucide-react';
import { User } from './types/user';
import { ROLE_METADATA } from './types/user';
import { usePermissions } from './hooks/usePermissions';
import { PhoenixLogo } from './components/PhoenixLogo';
import { WorkspaceAssistant } from './components/WorkspaceAssistant';
import { SourceExtractor } from './components/SourceExtractor';

// ── Source extractor shortcut — visit /?extract to open ───────────────────────
if (typeof window !== 'undefined' && window.location.search.includes('extract')) {
  // Render extractor immediately before React even boots
}

// ── App stage type ─────────────────────────────────────────────────────────────

type AppStage = 'login' | 'training' | 'acknowledgment' | 'main';

// AVAILITY_RECORDS: live data is loaded from the API inside AvailityRouting
const AVAILITY_RECORDS: never[] = [];



// ── App ────────────────────────────────────────────────────────────────────────

function App() {
  const [stage, setStage] = useState<AppStage>('login');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [activeTab,    setActiveTab]    = useState<ActiveTab>('general');
  const [generalView,  setGeneralView]  = useState<GeneralView>('dashboard');
  const [phiView,      setPhiView]      = useState<PhiView>('records');
  const [isChatOpen,   setIsChatOpen]   = useState(false);

  // SLA monitor — reads portal rules from store and polls intake records
  const portalRules = usePortalRoutingStore(s => s.rules);
  const slaStats    = useSlaMonitor(portalRules, stage === 'main');
  const fontSize    = useSettingsStore(s => s.settings.fontSize);
  useFontSize(fontSize);

  // ── Permissions derived from the current user ─────────────────────────────
  const perms = usePermissions(currentUser);

  // ── Stable callbacks (must be defined before any early returns) ───────────
  const handleLogin = useCallback((user: User) => {
    setCurrentUser(user);
    setStage(user.role === 'CEO' ? 'main' : 'training');
  }, []);

  const handleTrainingComplete    = useCallback(() => setStage('acknowledgment'), []);
  const handleAcknowledgmentComplete = useCallback(() => setStage('main'), []);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    setStage('login');
    setActiveTab('general');
    setGeneralView('dashboard');
  }, []);

  const handleTabChange = useCallback((tab: ActiveTab) => setActiveTab(tab), []);

  const handleNavigate = useCallback((tab: string, view?: string) => {
    if (tab === 'phi') {
      setActiveTab('phi');
      if (view) setPhiView(view as PhiView);
    } else {
      setActiveTab('general');
      if (view) setGeneralView(view as GeneralView);
    }
  }, []);

  const handleContextNavigate = useCallback(({ tab, view }: { tab: string; view: string }) => {
    if (tab === 'phi') {
      setActiveTab('phi');
      setPhiView(view as PhiView);
    } else {
      setActiveTab('general');
      setGeneralView(view as GeneralView);
    }
  }, []);

  // Full navigation provider value — hook must be above all early returns
  const navProviderValue = useNavigationProvider(handleContextNavigate);

  // ── Source extractor shortcut: visit /?extract in the app preview ──────────
  if (typeof window !== 'undefined' && window.location.search.includes('extract')) {
    return <SourceExtractor />;
  }

  // Pre-auth screens
  if (stage === 'login') return <LoginScreen onLogin={handleLogin} />;
  if (stage === 'training') return <TrainingPage onComplete={handleTrainingComplete} />;
  if (stage === 'acknowledgment' && currentUser) {
    return (
      <AcknowledgmentPage
        userName={currentUser.displayName}
        onAcknowledge={handleAcknowledgmentComplete}
      />
    );
  }
  if (!currentUser) return <LoginScreen onLogin={handleLogin} />;

  return (
    <NavigationContext.Provider value={navProviderValue}>
    <SlaMonitorContext.Provider value={slaStats}>
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">

      {/* ── Sidebar ── */}
      <Sidebar
        activeTab={activeTab}
        generalView={generalView}
        phiView={phiView}
        currentUser={currentUser}
        onTabChange={handleTabChange}
        onGeneralNav={setGeneralView}
        onPhiNav={setPhiView}
        onLogout={handleLogout}
      />

      {/* ── Right column: header + scrollable content ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="shrink-0 border-b border-amber-900/30 backdrop-blur-lg bg-black/20 z-20">
          <div className="relative flex items-center px-6 py-4">

            {/* Faint amber glow behind the logo area only */}
            <div
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-72 pointer-events-none"
              aria-hidden="true"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-amber-500/10 via-amber-600/5 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/8 to-transparent" />
            </div>

            {/* Header right: PHI badge + notification bell — pinned right */}
            <div className="absolute right-6 flex items-center gap-3">
              {activeTab === 'phi' && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/25 text-xs font-bold tracking-wide">
                  <Shield className="w-3.5 h-3.5" />
                  PHI Protected
                </span>
              )}
              <NotificationBell />
            </div>

            {/* Logo + title — truly centered */}
            <div className="relative flex items-center gap-4 mx-auto">
              <PhoenixLogo variant="icon" size="w-24 h-24" />
              <div>
                <p className="text-lg font-bold text-white leading-tight tracking-tight">
                  Phoenix Behavioral Healthcare
                </p>
                <p className="text-sm text-slate-400 mt-0.5 font-medium flex items-center gap-2">
                  Medical Records Intake · {currentUser.displayName}
                  {perms.role && (
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${ROLE_METADATA[perms.role].badgeClass}`}>
                      {ROLE_METADATA[perms.role].label}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* PHI banner */}
          {activeTab === 'phi' && (
            <div className="bg-rose-950/60 border-t border-rose-500/20 px-6 py-1.5 flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <p className="text-xs text-rose-300/80">
                <span className="font-semibold text-rose-300">Protected Health Information (PHI)</span>
                {' '}— This section contains sensitive patient data governed by HIPAA. Access is logged and audited. Do not share, copy, or transmit outside authorized systems.
              </p>
            </div>
          )}

          {/* SLA alert strip — shown regardless of active tab */}
          <SlaAlertStrip
            onNavigate={() => {
              setActiveTab('phi');
              setPhiView('availity');
            }}
          />
        </header>

        {/* Scrollable main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-6 py-8">

            {/* ── General tab ── */}
            {activeTab === 'general' && (
              <>
                {generalView === 'dashboard' && perms.can('view:dashboard') && (
                  <Dashboard onNavigate={handleNavigate} />
                )}
                {generalView === 'assistant' && perms.can('view:assistant') && <WorkspaceAssistant />}
                {generalView === 'flowchart' && perms.can('view:routingRules') && <FlowchartView />}
                {generalView === 'routing'   && perms.can('view:smartRouting') && <IntelligentRoutingPage />}
                {generalView === 'docs'      && perms.can('view:documents') && <DocumentRepository />}
                {generalView === 'workflows' && perms.can('view:workflows') && (
                  <div className="space-y-10">
                    <AutomationHealthDashboard />
                    <WorkflowMonitor />
                  </div>
                )}
                {generalView === 'export'   && perms.can('action:exportData') && <ExportPanel />}
                {generalView === 'settings' && perms.can('view:settings') && <SettingsPage user={currentUser} permissions={perms} />}

                {/* Access denied fallback */}
                {(['flowchart', 'routing', 'export', 'settings', 'workflows'].includes(generalView)) &&
                  !perms.can(
                    generalView === 'flowchart' ? 'view:routingRules'
                    : generalView === 'routing' ? 'view:smartRouting'
                    : generalView === 'export' ? 'action:exportData'
                    : generalView === 'settings' ? 'view:settings'
                    : 'view:workflows'
                  ) && (
                  <AccessDenied role={perms.role} />
                )}
              </>
            )}

            {/* ── PHI tab ── */}
            {activeTab === 'phi' && perms.can('action:accessPhi') && (
              <>
                {phiView === 'records'   && perms.can('view:records') && <RecordsPanel />}
                {phiView === 'availity'  && perms.can('view:insurancePortals') && <AvailityRouting records={AVAILITY_RECORDS} />}
                {phiView === 'analytics' && perms.can('view:analytics') && <AnalyticsDashboard />}
                {phiView === 'team'      && perms.can('view:team') && <TeamPanel />}
              </>
            )}
            {activeTab === 'phi' && !perms.can('action:accessPhi') && (
              <AccessDenied role={perms.role} />
            )}

          </div>
        </main>
      </div>

      {/* ── Agent Chat ── */}
      <AgentChat
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen(!isChatOpen)}
      />
    </div>
    </SlaMonitorContext.Provider>
    </NavigationContext.Provider>
  );
}

// ── Access Denied screen ──────────────────────────────────────────────────────

function AccessDenied({ role }: { role: string | null }) {
  const meta = role ? ROLE_METADATA[role as keyof typeof ROLE_METADATA] : null;
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
        <Shield className="w-8 h-8 text-rose-400" />
      </div>
      <div className="max-w-sm">
        <h2 className="text-xl font-bold text-white mb-2">Access Restricted</h2>
        <p className="text-slate-400 text-sm leading-relaxed">
          Your current role{meta ? ` (${meta.label})` : ''} does not have permission to view this section.
          Please contact your administrator if you believe this is an error.
        </p>
      </div>
      {meta && (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${meta.badgeClass}`}>
          {meta.label} — {meta.description}
        </span>
      )}
    </div>
  );
}

export default App;

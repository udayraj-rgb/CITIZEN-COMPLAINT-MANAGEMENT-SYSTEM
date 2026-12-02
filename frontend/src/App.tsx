import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Database,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquarePlus,
  RefreshCw,
  Server,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { CcmsApiClient, resetDemoDb } from './api/ccmsClient';
import { AuthModal } from './components/AuthModal';
import { CitizenPortalView } from './components/CitizenPortalView';
import { ComplaintDetailDrawer } from './components/ComplaintDetailDrawer';
import { ComplaintModal } from './components/ComplaintModal';
import { ComplaintsView } from './components/ComplaintsView';
import { DashboardView } from './components/DashboardView';
import {
  CitizensView,
  DepartmentsView,
  OfficersView,
} from './components/EntitiesViews';
import { SettingsModal } from './components/SettingsModal';
import type {
  AuthUser,
  Citizen,
  Complaint,
  ComplaintStatus,
  ConnectionMode,
  DashboardSummary,
  Department,
  NavTab,
  Officer,
  UserRole,
} from './types/ccms';

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'complaints', label: 'Complaints', icon: ClipboardList },
  { id: 'citizen-portal', label: 'Citizen Portal', icon: MessageSquarePlus },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'officers', label: 'Officers', icon: ShieldCheck },
  { id: 'citizens', label: 'Citizens', icon: Users },
];

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [mode, setMode] = useState<ConnectionMode>('live');
  const [backendReachable, setBackendReachable] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [citizens, setCitizens] = useState<Citizen[]>([]);
  const [summary, setSummary] = useState<DashboardSummary>({
    totalComplaints: 0,
    pendingComplaints: 0,
    assignedComplaints: 0,
    resolvedComplaints: 0,
    departmentWiseReport: {},
  });

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Modals & Drawers
  const [inspectComplaintId, setInspectComplaintId] = useState<string | null>(null);
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const [editingComplaint, setEditingComplaint] = useState<Complaint | null>(null);
  const [citizenFilterForComplaints, setCitizenFilterForComplaints] = useState('ALL');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  const client = useMemo(
    () => new CcmsApiClient(mode, authUser?.token),
    [mode, authUser?.token]
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const loadAllData = useCallback(
    async (targetClient: CcmsApiClient) => {
      setLoading(true);
      try {
        const [depts, offs, cits, comps, dash] = await Promise.all([
          targetClient.getDepartments(),
          targetClient.getOfficers(),
          targetClient.getCitizens(),
          targetClient.getComplaints(),
          targetClient.getDashboardSummary(),
        ]);
        setDepartments(depts);
        setOfficers(offs);
        setCitizens(cits);
        setComplaints(comps);
        setSummary(dash);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Initial bootstrap: check if Spring Boot :8081 is online; fallback cleanly to Demo Sandbox
  useEffect(() => {
    let active = true;
    const init = async () => {
      const liveClient = new CcmsApiClient('live');
      const online = await liveClient.checkBackendHealth();
      if (!active) return;
      setBackendReachable(online);
      if (online) {
        setMode('live');
        await loadAllData(liveClient);
      } else {
        setMode('demo');
        const demoClient = new CcmsApiClient('demo');
        await loadAllData(demoClient);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [loadAllData]);

  const refreshData = useCallback(async () => {
    await loadAllData(client);
  }, [client, loadAllData]);

  const handleSelectMode = async (nextMode: ConnectionMode) => {
    if (nextMode === 'live') {
      const probe = new CcmsApiClient('live', authUser?.token);
      const online = await probe.checkBackendHealth();
      setBackendReachable(online);
      if (!online) {
        showToast('Spring Boot backend at localhost:8081 is not reachable. Staying in Demo Mode.');
        setMode('demo');
        await loadAllData(new CcmsApiClient('demo'));
        return;
      }
      setMode('live');
      await loadAllData(probe);
      showToast('Connected to Live Spring Boot API (:8081)');
    } else {
      setMode('demo');
      await loadAllData(new CcmsApiClient('demo'));
      showToast('Switched to Local Demo Sandbox');
    }
  };

  const inspectedComplaint = useMemo(
    () => complaints.find((c) => c.complaintId === inspectComplaintId) ?? null,
    [complaints, inspectComplaintId]
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-950 text-slate-200 lg:flex">
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-extrabold tracking-tight text-white">
              CCMS Portal
            </p>
            <p className="text-[11px] text-slate-400">Citizen Grievance Desk</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'complaints') setCitizenFilterForComplaints('ALL');
                  setActiveTab(item.id);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom Connection & Auth Box */}
        <div className="space-y-2.5 border-t border-slate-800 p-4">
          <button
            type="button"
            onClick={() => setSettingsModalOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2.5 text-left text-xs transition hover:border-slate-700"
          >
            <div className="flex items-center gap-2">
              {mode === 'live' ? (
                <Server className="h-4 w-4 text-emerald-400" />
              ) : (
                <Database className="h-4 w-4 text-amber-400" />
              )}
              <div>
                <p className="font-semibold text-white">
                  {mode === 'live' ? 'Live Spring Boot' : 'Demo Sandbox'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {mode === 'live' ? 'localhost:8081' : 'Pre-seeded local data'}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-semibold text-blue-400">Switch</span>
          </button>

          {authUser ? (
            <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2 text-xs">
              <div>
                <p className="font-semibold text-white">{authUser.username}</p>
                <p className="text-[10px] text-slate-400">{authUser.role}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAuthUser(null);
                  showToast('Signed out');
                }}
                title="Sign out"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-900"
            >
              <LogIn className="h-3.5 w-3.5" />
              Admin / Staff Login
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900 lg:hidden">
                CCMS Portal
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  mode === 'live'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-700'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    mode === 'live' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {mode === 'live'
                  ? 'Connected: Spring Boot :8081'
                  : 'Demo Sandbox (Backend :8081 Offline)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshData()}
              title="Refresh data"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              API Settings
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              summary={summary}
              complaints={complaints}
              departments={departments}
              citizens={citizens}
              officers={officers}
              onNavigate={(tab) => setActiveTab(tab)}
              onInspectComplaint={(c) => setInspectComplaintId(c.complaintId)}
              onNewComplaint={() => {
                setEditingComplaint(null);
                setComplaintModalOpen(true);
              }}
            />
          )}

          {activeTab === 'complaints' && (
            <ComplaintsView
              key={citizenFilterForComplaints}
              complaints={complaints}
              citizens={citizens}
              departments={departments}
              officers={officers}
              initialCitizenFilter={citizenFilterForComplaints}
              onInspect={(c) => setInspectComplaintId(c.complaintId)}
              onNew={() => {
                setEditingComplaint(null);
                setComplaintModalOpen(true);
              }}
              onEdit={(c) => {
                setEditingComplaint(c);
                setComplaintModalOpen(true);
              }}
              onDelete={async (id) => {
                await client.deleteComplaint(id);
                await refreshData();
                showToast('Complaint deleted');
              }}
            />
          )}

          {activeTab === 'citizen-portal' && (
            <CitizenPortalView
              citizens={citizens}
              departments={departments}
              officers={officers}
              complaints={complaints}
              onCreateCitizen={async (payload) => {
                const created = await client.createCitizen(payload);
                await refreshData();
                return created;
              }}
              onCreateComplaint={async (payload) => {
                const created = await client.createComplaint(payload);
                await refreshData();
                showToast('Grievance submitted');
                return created;
              }}
              onInspectComplaint={(c) => setInspectComplaintId(c.complaintId)}
            />
          )}

          {activeTab === 'departments' && (
            <DepartmentsView
              departments={departments}
              officers={officers}
              complaints={complaints}
              onCreate={async (payload) => {
                await client.createDepartment(payload);
                await refreshData();
                showToast('Department created');
              }}
              onUpdate={async (id, payload) => {
                await client.updateDepartment(id, payload);
                await refreshData();
                showToast('Department updated');
              }}
              onDelete={async (id) => {
                await client.deleteDepartment(id);
                await refreshData();
                showToast('Department deleted');
              }}
            />
          )}

          {activeTab === 'officers' && (
            <OfficersView
              officers={officers}
              departments={departments}
              complaints={complaints}
              onCreate={async (payload) => {
                await client.createOfficer(payload);
                await refreshData();
                showToast('Officer added');
              }}
              onUpdate={async (id, payload) => {
                await client.updateOfficer(id, payload);
                await refreshData();
                showToast('Officer updated');
              }}
              onDelete={async (id) => {
                await client.deleteOfficer(id);
                await refreshData();
                showToast('Officer deleted');
              }}
            />
          )}

          {activeTab === 'citizens' && (
            <CitizensView
              citizens={citizens}
              complaints={complaints}
              onCreate={async (payload) => {
                await client.createCitizen(payload);
                await refreshData();
                showToast('Citizen registered');
              }}
              onUpdate={async (id, payload) => {
                await client.updateCitizen(id, payload);
                await refreshData();
                showToast('Citizen updated');
              }}
              onDelete={async (id) => {
                await client.deleteCitizen(id);
                await refreshData();
                showToast('Citizen deleted');
              }}
              onViewCitizenComplaints={(citizenId) => {
                setCitizenFilterForComplaints(citizenId);
                setActiveTab('complaints');
              }}
            />
          )}
        </main>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative flex w-64 flex-col bg-slate-950 p-4 text-slate-200">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-base font-extrabold text-white">
                CCMS Portal
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active ? 'bg-blue-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Modals & Drawers */}
      {complaintModalOpen && (
        <ComplaintModal
          initial={editingComplaint}
          citizens={citizens}
          departments={departments}
          onClose={() => {
            setComplaintModalOpen(false);
            setEditingComplaint(null);
          }}
          onSubmit={async (payload) => {
            if (editingComplaint) {
              await client.updateComplaint(editingComplaint.complaintId, payload);
              showToast('Complaint updated');
            } else {
              await client.createComplaint(payload);
              showToast('Complaint registered');
            }
            await refreshData();
          }}
        />
      )}

      <ComplaintDetailDrawer
        key={inspectedComplaint?.complaintId ?? 'closed'}
        complaint={inspectedComplaint}
        citizens={citizens}
        departments={departments}
        officers={officers}
        fetchHistory={(id) => client.getComplaintHistory(id)}
        onAssignOfficer={async (complaintId, officerId) => {
          await client.assignComplaint(complaintId, officerId);
          await refreshData();
          showToast('Officer assigned to complaint');
        }}
        onUpdateStatus={async (complaintId: string, status: ComplaintStatus) => {
          await client.updateComplaintStatus(complaintId, status);
          await refreshData();
          showToast(`Complaint marked ${status}`);
        }}
        onClose={() => setInspectComplaintId(null)}
      />

      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onLogin={async (payload) => {
            const user = await client.login(payload);
            setAuthUser(user);
            showToast(user.message || `Signed in as ${user.username}`);
          }}
          onRegister={async (payload: {
            username: string;
            password: string;
            role: UserRole;
          }) => {
            const res = await client.register(payload);
            return res.message;
          }}
        />
      )}

      {settingsModalOpen && (
        <SettingsModal
          mode={mode}
          backendReachable={backendReachable}
          onSelectMode={handleSelectMode}
          onResetDemo={async () => {
            resetDemoDb();
            await loadAllData(new CcmsApiClient('demo'));
            showToast('Demo data restored to defaults');
          }}
          onClose={() => setSettingsModalOpen(false)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;

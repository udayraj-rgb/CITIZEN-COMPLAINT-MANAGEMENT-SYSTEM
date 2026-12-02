import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Plus,
  UserCheck,
} from 'lucide-react';
import type {
  Citizen,
  Complaint,
  DashboardSummary,
  Department,
  NavTab,
  Officer,
} from '../types/ccms';
import {
  resolveCitizen,
  resolveDepartmentName,
  resolveOfficer,
} from '../utils/helpers';
import { StatusBadge } from './StatusBadge';

interface DashboardViewProps {
  summary: DashboardSummary;
  complaints: Complaint[];
  departments: Department[];
  citizens: Citizen[];
  officers: Officer[];
  onNavigate: (tab: NavTab) => void;
  onInspectComplaint: (complaint: Complaint) => void;
  onNewComplaint: () => void;
}

export function DashboardView({
  summary,
  complaints,
  departments,
  citizens,
  officers,
  onNavigate,
  onInspectComplaint,
  onNewComplaint,
}: DashboardViewProps) {
  const resolutionRate =
    summary.totalComplaints > 0
      ? Math.round((summary.resolvedComplaints / summary.totalComplaints) * 100)
      : 0;

  // Aggregate department-wise report cleanly (resolving IDs/names)
  const deptCounts = new Map<string, number>();
  for (const [key, val] of Object.entries(summary.departmentWiseReport)) {
    const label = resolveDepartmentName(key, departments);
    deptCounts.set(label, (deptCounts.get(label) ?? 0) + val);
  }
  const deptEntries = Array.from(deptCounts.entries()).sort((a, b) => b[1] - a[1]);
  const maxDeptCount = Math.max(1, ...deptEntries.map(([, count]) => count));

  const triageComplaints = complaints
    .slice()
    .sort((a, b) => {
      const rank = { PENDING: 0, ASSIGNED: 1, RESOLVED: 2 };
      return rank[a.status] - rank[b.status];
    })
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            Civic Grievance Operations
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Command Center Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time overview of citizen complaints, departmental load, and officer resolution progress.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('citizen-portal')}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Citizen Portal
          </button>
          <button
            type="button"
            onClick={onNewComplaint}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            Register Complaint
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Complaints
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <ClipboardList className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {summary.totalComplaints}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {departments.length} civic departments
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Pending Triage
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <AlertCircle className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {summary.pendingComplaints}
          </p>
          <p className="mt-1 text-xs text-slate-500">Awaiting officer assignment</p>
        </div>

        <div className="rounded-2xl border border-sky-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-sky-700">
              Assigned & Active
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <UserCheck className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {summary.assignedComplaints}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Handled by {officers.length} active officers
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Resolved Cases
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-3xl font-extrabold text-slate-900">
              {summary.resolvedComplaints}
            </p>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
              {resolutionRate}% rate
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Verified closed grievances</p>
        </div>
      </div>

      {/* Analytics + Triage Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Department-Wise Report */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Building2 className="h-4 w-4 text-blue-600" />
                Department-Wise Load
              </h2>
              <p className="text-xs text-slate-500">
                From /api/dashboard/department-wise-report
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('departments')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Manage
            </button>
          </div>

          {deptEntries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
              No department complaint data yet.
            </div>
          ) : (
            <div className="space-y-4">
              {deptEntries.map(([deptName, count]) => {
                const pct = Math.round((count / maxDeptCount) * 100);
                return (
                  <div key={deptName}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{deptName}</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {count} {count === 1 ? 'case' : 'cases'}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Resolution Progress Bar */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Lifecycle Distribution</span>
              <span className="text-slate-500">{summary.totalComplaints} total</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
              {summary.totalComplaints > 0 && (
                <>
                  <div
                    className="bg-emerald-500"
                    style={{
                      width: `${(summary.resolvedComplaints / summary.totalComplaints) * 100}%`,
                    }}
                    title={`Resolved: ${summary.resolvedComplaints}`}
                  />
                  <div
                    className="bg-sky-500"
                    style={{
                      width: `${(summary.assignedComplaints / summary.totalComplaints) * 100}%`,
                    }}
                    title={`Assigned: ${summary.assignedComplaints}`}
                  />
                  <div
                    className="bg-amber-400"
                    style={{
                      width: `${(summary.pendingComplaints / summary.totalComplaints) * 100}%`,
                    }}
                    title={`Pending: ${summary.pendingComplaints}`}
                  />
                </>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-4 text-[11px] font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Resolved (
                {summary.resolvedComplaints})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-500" /> Assigned (
                {summary.assignedComplaints})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" /> Pending (
                {summary.pendingComplaints})
              </span>
            </div>
          </div>
        </div>

        {/* Triage Queue */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Priority Triage Queue</h2>
              <p className="text-xs text-slate-500">
                Click any complaint to assign an officer or inspect lifecycle history
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('complaints')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {triageComplaints.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No complaints registered yet.
              </div>
            ) : (
              triageComplaints.map((c) => {
                const citizen = resolveCitizen(c.citizenId, citizens);
                const officer = resolveOfficer(c.officerId, officers);
                const dept = resolveDepartmentName(c.departmentId, departments);
                return (
                  <button
                    key={c.complaintId}
                    type="button"
                    onClick={() => onInspectComplaint(c)}
                    className="flex w-full items-start justify-between gap-4 py-3.5 text-left transition hover:bg-slate-50/80"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={c.status} />
                        <span className="text-xs font-medium text-slate-500">{dept}</span>
                      </div>
                      <p className="mt-1.5 truncate text-sm font-semibold text-slate-900">
                        {c.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        Citizen: {citizen?.name ?? c.citizenId} •{' '}
                        {officer ? `Officer: ${officer.officerName}` : 'Unassigned'}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      Manage
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

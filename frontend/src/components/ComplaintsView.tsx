import { useMemo, useState } from 'react';
import {
  Clock,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  Citizen,
  Complaint,
  ComplaintStatus,
  Department,
  Officer,
} from '../types/ccms';
import {
  resolveCitizen,
  resolveDepartmentName,
  resolveOfficer,
  shortId,
} from '../utils/helpers';
import { StatusBadge } from './StatusBadge';

interface ComplaintsViewProps {
  complaints: Complaint[];
  citizens: Citizen[];
  departments: Department[];
  officers: Officer[];
  initialCitizenFilter?: string;
  onInspect: (complaint: Complaint) => void;
  onNew: () => void;
  onEdit: (complaint: Complaint) => void;
  onDelete: (complaintId: string) => Promise<void>;
}

export function ComplaintsView({
  complaints,
  citizens,
  departments,
  officers,
  initialCitizenFilter = 'ALL',
  onInspect,
  onNew,
  onEdit,
  onDelete,
}: ComplaintsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ComplaintStatus>('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [citizenFilter, setCitizenFilter] = useState(initialCitizenFilter);

  const counts = useMemo(
    () => ({
      ALL: complaints.length,
      PENDING: complaints.filter((c) => c.status === 'PENDING').length,
      ASSIGNED: complaints.filter((c) => c.status === 'ASSIGNED').length,
      RESOLVED: complaints.filter((c) => c.status === 'RESOLVED').length,
    }),
    [complaints]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (deptFilter !== 'ALL') {
        const resolvedName = resolveDepartmentName(c.departmentId, departments);
        const targetDept = departments.find((d) => d.departmentId === deptFilter);
        if (
          c.departmentId !== deptFilter &&
          resolvedName.toLowerCase() !== targetDept?.departmentName.toLowerCase()
        ) {
          return false;
        }
      }
      if (citizenFilter !== 'ALL' && c.citizenId !== citizenFilter) return false;
      if (q) {
        const citizenName = resolveCitizen(c.citizenId, citizens)?.name ?? '';
        const deptName = resolveDepartmentName(c.departmentId, departments);
        const hay = `${c.complaintId} ${c.title} ${c.description} ${citizenName} ${deptName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, statusFilter, deptFilter, citizenFilter, search, citizens, departments]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Complaints Registry
          </h1>
          <p className="text-sm text-slate-500">
            Filter, assign officers, update statuses, and inspect full lifecycle audit trails.
          </p>
        </div>
        <button
          type="button"
          onClick={onNew}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          New Complaint
        </button>
      </div>

      {/* Filters Card */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
        {/* Status Pills */}
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'PENDING', 'ASSIGNED', 'RESOLVED'] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{st === 'ALL' ? 'All Cases' : st}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-slate-700'
                  }`}
                >
                  {counts[st]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Dropdowns */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, title, citizen, or keyword…"
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.departmentId} value={d.departmentId}>
                {d.departmentName}
              </option>
            ))}
          </select>

          <select
            value={citizenFilter}
            onChange={(e) => setCitizenFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="ALL">All Citizens</option>
            {citizens.map((c) => (
              <option key={c.citizenId} value={c.citizenId}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Complaint</th>
                <th className="px-4 py-3.5">Citizen</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">Officer</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                    No complaints match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const citizen = resolveCitizen(c.citizenId, citizens);
                  const officer = resolveOfficer(c.officerId, officers);
                  const deptName = resolveDepartmentName(c.departmentId, departments);

                  return (
                    <tr
                      key={c.complaintId}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="max-w-xs px-5 py-4">
                        <button
                          type="button"
                          onClick={() => onInspect(c)}
                          className="text-left"
                        >
                          <p className="font-semibold text-slate-900 hover:text-blue-700">
                            {c.title}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {c.description}
                          </p>
                          <span className="mt-1 inline-block font-mono text-[11px] text-slate-400">
                            {shortId(c.complaintId)}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-slate-800">
                          {citizen?.name ?? shortId(c.citizenId)}
                        </p>
                        {citizen?.mobile && (
                          <p className="text-xs text-slate-500">{citizen.mobile}</p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-700">{deptName}</td>
                      <td className="px-4 py-4">
                        {officer ? (
                          <span className="font-medium text-slate-800">
                            {officer.officerName}
                          </span>
                        ) : (
                          <span className="text-xs italic text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspect(c)}
                            title="Inspect & Lifecycle History"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Clock className="h-3.5 w-3.5 text-blue-600" />
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(c)}
                            title="Edit complaint"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(`Delete complaint "${c.title}"?`)
                              ) {
                                void onDelete(c.complaintId);
                              }
                            }}
                            title="Delete complaint"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

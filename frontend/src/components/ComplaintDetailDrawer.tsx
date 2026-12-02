import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  Citizen,
  Complaint,
  ComplaintHistory,
  ComplaintStatus,
  Department,
  Officer,
} from '../types/ccms';
import {
  formatDateTime,
  resolveCitizen,
  resolveDepartmentName,
  resolveOfficer,
} from '../utils/helpers';
import { StatusBadge } from './StatusBadge';

interface ComplaintDetailDrawerProps {
  complaint: Complaint | null;
  citizens: Citizen[];
  departments: Department[];
  officers: Officer[];
  fetchHistory: (complaintId: string) => Promise<ComplaintHistory[]>;
  onAssignOfficer: (complaintId: string, officerId: string) => Promise<void>;
  onUpdateStatus: (complaintId: string, status: ComplaintStatus) => Promise<void>;
  onClose: () => void;
}

export function ComplaintDetailDrawer({
  complaint,
  citizens,
  departments,
  officers,
  fetchHistory,
  onAssignOfficer,
  onUpdateStatus,
  onClose,
}: ComplaintDetailDrawerProps) {
  const [history, setHistory] = useState<ComplaintHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedOfficerId, setSelectedOfficerId] = useState(complaint?.officerId ?? '');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!complaint) return;
    let active = true;
    void fetchHistory(complaint.complaintId)
      .then((items) => {
        if (active) setHistory(items);
      })
      .catch(() => {
        if (active) setHistory([]);
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [complaint, fetchHistory]);

  if (!complaint) return null;

  const citizen = resolveCitizen(complaint.citizenId, citizens);
  const departmentName = resolveDepartmentName(complaint.departmentId, departments);
  const assignedOfficer = resolveOfficer(complaint.officerId, officers);

  const deptOfficers = officers.filter(
    (o) =>
      o.departmentId === complaint.departmentId ||
      o.departmentId.toLowerCase() === departmentName.toLowerCase()
  );
  const officerChoices = deptOfficers.length > 0 ? officers : officers;

  const handleAssign = async () => {
    if (!selectedOfficerId) return;
    setBusy(true);
    setActionError(null);
    try {
      await onAssignOfficer(complaint.complaintId, selectedOfficerId);
      const updated = await fetchHistory(complaint.complaintId);
      setHistory(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to assign officer');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (status: ComplaintStatus) => {
    setBusy(true);
    setActionError(null);
    try {
      await onUpdateStatus(complaint.complaintId, status);
      const updated = await fetchHistory(complaint.complaintId);
      setHistory(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div className="space-y-1.5 pr-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={complaint.status} />
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                #{complaint.complaintId}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{complaint.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {actionError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {actionError}
            </div>
          )}

          {/* Description */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Grievance Description
            </p>
            <p className="text-sm leading-relaxed text-slate-700">
              {complaint.description}
            </p>
          </div>

          {/* Entities Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <User className="h-3.5 w-3.5 text-blue-600" />
                Reported By Citizen
              </div>
              {citizen ? (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">{citizen.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Mail className="h-3 w-3 text-slate-400" />
                    {citizen.email}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Phone className="h-3 w-3 text-slate-400" />
                    {citizen.mobile}
                  </p>
                </div>
              ) : (
                <p className="font-mono text-xs text-slate-600">{complaint.citizenId}</p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Building2 className="h-3.5 w-3.5 text-blue-600" />
                Department & Officer
              </div>
              <p className="text-sm font-semibold text-slate-900">{departmentName}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                {assignedOfficer ? assignedOfficer.officerName : 'No officer assigned yet'}
              </p>
            </div>
          </div>

          {/* Officer Assignment */}
          <div className="rounded-xl border border-slate-200 p-4">
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <UserCheck className="h-3.5 w-3.5 text-blue-600" />
              Assign Handling Officer
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={selectedOfficerId}
                onChange={(e) => setSelectedOfficerId(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Select an officer…</option>
                {officerChoices.map((o) => (
                  <option key={o.officerId} value={o.officerId}>
                    {o.officerName} ({resolveDepartmentName(o.departmentId, departments)})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedOfficerId || busy}
                onClick={handleAssign}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {busy ? 'Updating…' : 'Assign'}
              </button>
            </div>
          </div>

          {/* Status Controls */}
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
              Update Resolution Status
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['PENDING', 'ASSIGNED', 'RESOLVED'] as ComplaintStatus[]).map((st) => {
                const isActive = complaint.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={busy || isActive}
                    onClick={() => handleStatusChange(st)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      isActive
                        ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-600/15'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    } disabled:cursor-default`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Complaint Lifecycle History */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Clock className="h-4 w-4 text-blue-600" />
                Complaint Lifecycle History
              </h3>
              <span className="text-xs text-slate-500">
                {history.length} {history.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            {loadingHistory ? (
              <div className="rounded-xl border border-slate-200 p-4 text-center text-xs text-slate-500">
                Loading lifecycle timeline…
              </div>
            ) : history.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                No status history entries recorded yet.
              </div>
            ) : (
              <ol className="relative ml-2.5 space-y-4 border-l-2 border-slate-200 pl-5">
                {history.map((item, idx) => (
                  <li key={item.historyId || idx} className="relative">
                    <span
                      className={`absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white ${
                        item.status === 'RESOLVED'
                          ? 'bg-emerald-500'
                          : item.status === 'ASSIGNED'
                            ? 'bg-sky-500'
                            : 'bg-amber-500'
                      }`}
                    >
                      {item.status === 'RESOLVED' && (
                        <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                      )}
                    </span>
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                      <div>
                        <StatusBadge status={item.status} />
                        <p className="mt-1 font-mono text-[11px] text-slate-400">
                          Event ID: {item.historyId}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-slate-600">
                        {formatDateTime(item.updatedDate)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

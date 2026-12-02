import { useState, type FormEvent } from 'react';
import {
  Building2,
  Edit3,
  Mail,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { Citizen, Complaint, Department, Officer } from '../types/ccms';
import { resolveDepartmentName, shortId } from '../utils/helpers';

/* ==================== DEPARTMENTS VIEW ==================== */
interface DepartmentsViewProps {
  departments: Department[];
  officers: Officer[];
  complaints: Complaint[];
  onCreate: (payload: { departmentName: string }) => Promise<void>;
  onUpdate: (id: string, payload: { departmentName: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function DepartmentsView({
  departments,
  officers,
  complaints,
  onCreate,
  onUpdate,
  onDelete,
}: DepartmentsViewProps) {
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<Department | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      if (editing) {
        await onUpdate(editing.departmentId, { departmentName: name.trim() });
        setEditing(null);
      } else {
        await onCreate({ departmentName: name.trim() });
      }
      setName('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Civic Departments
        </h1>
        <p className="text-sm text-slate-500">
          Manage municipal departments responsible for resolving public grievances.
        </p>
      </div>

      {/* Add / Edit Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Department name (e.g., Public Parks and Sanitation)"
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
          required
        />
        <div className="flex items-center gap-2">
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setName('');
              }}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {editing ? 'Update Department' : 'Add Department'}
          </button>
        </div>
      </form>

      {/* Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {departments.map((d) => {
          const deptOfficers = officers.filter(
            (o) =>
              o.departmentId === d.departmentId ||
              o.departmentId.toLowerCase() === d.departmentName.toLowerCase()
          ).length;
          const deptComplaints = complaints.filter(
            (c) =>
              c.departmentId === d.departmentId ||
              resolveDepartmentName(c.departmentId, departments) === d.departmentName
          ).length;

          return (
            <div
              key={d.departmentId}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {d.departmentName}
                    </h3>
                    <p className="font-mono text-[11px] text-slate-400">
                      {shortId(d.departmentId)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(d);
                      setName(d.departmentName);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete department "${d.departmentName}"?`)) {
                        void onDelete(d.departmentId);
                      }
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-slate-500">Officers</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900">{deptOfficers}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-slate-500">Complaints</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900">{deptComplaints}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== OFFICERS VIEW ==================== */
interface OfficersViewProps {
  officers: Officer[];
  departments: Department[];
  complaints: Complaint[];
  onCreate: (payload: Omit<Officer, 'officerId'>) => Promise<void>;
  onUpdate: (id: string, payload: Omit<Officer, 'officerId'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function OfficersView({
  officers,
  departments,
  complaints,
  onCreate,
  onUpdate,
  onDelete,
}: OfficersViewProps) {
  const [officerName, setOfficerName] = useState('');
  const [departmentId, setDepartmentId] = useState(
    departments[0]?.departmentId ?? ''
  );
  const [editing, setEditing] = useState<Officer | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!officerName.trim() || !departmentId) return;
    setBusy(true);
    try {
      if (editing) {
        await onUpdate(editing.officerId, {
          officerName: officerName.trim(),
          departmentId,
        });
        setEditing(null);
      } else {
        await onCreate({ officerName: officerName.trim(), departmentId });
      }
      setOfficerName('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Department Officers
        </h1>
        <p className="text-sm text-slate-500">
          Inspectors and field officers assigned to handle and resolve citizen complaints.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-12"
      >
        <input
          type="text"
          value={officerName}
          onChange={(e) => setOfficerName(e.target.value)}
          placeholder="Officer name (e.g., Inspector Ravi)"
          className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none md:col-span-5"
          required
        />
        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none md:col-span-4"
          required
        >
          {departments.map((d) => (
            <option key={d.departmentId} value={d.departmentId}>
              {d.departmentName}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2 md:col-span-3">
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setOfficerName('');
              }}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {editing ? 'Update' : 'Add Officer'}
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Officer</th>
              <th className="px-4 py-3.5">Department</th>
              <th className="px-4 py-3.5">Active Cases</th>
              <th className="px-4 py-3.5">Resolved</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {officers.map((o) => {
              const activeCount = complaints.filter(
                (c) => c.officerId === o.officerId && c.status !== 'RESOLVED'
              ).length;
              const resolvedCount = complaints.filter(
                (c) => c.officerId === o.officerId && c.status === 'RESOLVED'
              ).length;

              return (
                <tr key={o.officerId} className="hover:bg-slate-50/80">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                        <ShieldCheck className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{o.officerName}</p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {shortId(o.officerId)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-700">
                    {resolveDepartmentName(o.departmentId, departments)}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                      {activeCount} active
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {resolvedCount} closed
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(o);
                          setOfficerName(o.officerName);
                          const matchedDept = departments.find(
                            (d) =>
                              d.departmentId === o.departmentId ||
                              d.departmentName.toLowerCase() ===
                                o.departmentId.toLowerCase()
                          );
                          if (matchedDept) setDepartmentId(matchedDept.departmentId);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete officer "${o.officerName}"?`)) {
                            void onDelete(o.officerId);
                          }
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== CITIZENS VIEW ==================== */
interface CitizensViewProps {
  citizens: Citizen[];
  complaints: Complaint[];
  onCreate: (payload: Omit<Citizen, 'citizenId'>) => Promise<void>;
  onUpdate: (id: string, payload: Omit<Citizen, 'citizenId'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onViewCitizenComplaints: (citizenId: string) => void;
}

export function CitizensView({
  citizens,
  complaints,
  onCreate,
  onUpdate,
  onDelete,
  onViewCitizenComplaints,
}: CitizensViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [editing, setEditing] = useState<Citizen | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !mobile.trim()) return;
    setBusy(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
      };
      if (editing) {
        await onUpdate(editing.citizenId, payload);
        setEditing(null);
      } else {
        await onCreate(payload);
      }
      setName('');
      setEmail('');
      setMobile('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Citizens Directory
        </h1>
        <p className="text-sm text-slate-500">
          Registered citizens and their submitted complaint histories.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-12"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Citizen Full Name"
          className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none md:col-span-3"
          required
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address"
          className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none md:col-span-4"
          required
        />
        <input
          type="tel"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Mobile (10 digits)"
          className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none md:col-span-2"
          required
        />
        <div className="flex items-center gap-2 md:col-span-3">
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setName('');
                setEmail('');
                setMobile('');
              }}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {editing ? 'Update' : 'Register Citizen'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {citizens.map((c) => {
          const filedCount = complaints.filter(
            (comp) => comp.citizenId === c.citizenId
          ).length;

          return (
            <div
              key={c.citizenId}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{c.name}</h3>
                      <p className="font-mono text-[11px] text-slate-400">
                        {shortId(c.citizenId)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(c);
                        setName(c.name);
                        setEmail(c.email);
                        setMobile(c.mobile);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete citizen "${c.name}"?`)) {
                          void onDelete(c.citizenId);
                        }
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {c.email}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {c.mobile}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="text-xs font-medium text-slate-500">
                  {filedCount} {filedCount === 1 ? 'complaint' : 'complaints'} filed
                </span>
                <button
                  type="button"
                  onClick={() => onViewCitizenComplaints(c.citizenId)}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  View Complaints →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

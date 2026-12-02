import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Search,
  Send,
  UserPlus,
} from 'lucide-react';
import type { Citizen, Complaint, Department, Officer } from '../types/ccms';
import {
  resolveDepartmentName,
  resolveOfficer,
  shortId,
} from '../utils/helpers';
import { StatusBadge } from './StatusBadge';

interface CitizenPortalViewProps {
  citizens: Citizen[];
  departments: Department[];
  officers: Officer[];
  complaints: Complaint[];
  onCreateCitizen: (payload: Omit<Citizen, 'citizenId'>) => Promise<Citizen>;
  onCreateComplaint: (payload: {
    title: string;
    description: string;
    citizenId: string;
    departmentId: string;
  }) => Promise<Complaint>;
  onInspectComplaint: (complaint: Complaint) => void;
}

export function CitizenPortalView({
  citizens,
  departments,
  officers,
  complaints,
  onCreateCitizen,
  onCreateComplaint,
  onInspectComplaint,
}: CitizenPortalViewProps) {
  const [citizenMode, setCitizenMode] = useState<'existing' | 'new'>('existing');
  const [selectedCitizenId, setSelectedCitizenId] = useState(
    citizens[0]?.citizenId ?? ''
  );
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newMobile, setNewMobile] = useState('');

  const [title, setTitle] = useState('');
  const [departmentId, setDepartmentId] = useState(
    departments[0]?.departmentId ?? ''
  );
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Tracker
  const [trackQuery, setTrackQuery] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      let targetCitizenId = selectedCitizenId;
      if (citizenMode === 'new') {
        if (!newName.trim() || !newEmail.trim() || !newMobile.trim()) {
          throw new Error('Please complete your name, email, and mobile number.');
        }
        const createdCitizen = await onCreateCitizen({
          name: newName.trim(),
          email: newEmail.trim(),
          mobile: newMobile.trim(),
        });
        targetCitizenId = createdCitizen.citizenId;
        setSelectedCitizenId(createdCitizen.citizenId);
        setCitizenMode('existing');
        setNewName('');
        setNewEmail('');
        setNewMobile('');
      }
      if (!targetCitizenId) {
        throw new Error('Please select or register a citizen profile.');
      }
      const created = await onCreateComplaint({
        title: title.trim(),
        description: description.trim(),
        citizenId: targetCitizenId,
        departmentId,
      });
      setSubmittedComplaint(created);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit grievance');
    } finally {
      setSubmitting(false);
    }
  };

  const citizenComplaints = complaints.filter((c) => {
    const q = trackQuery.trim().toLowerCase();
    if (!q) return c.citizenId === selectedCitizenId;
    return (
      c.complaintId.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.citizenId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          Public Self-Service Desk
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Citizen Grievance Portal
        </h1>
        <p className="text-sm text-slate-500">
          Submit a public service grievance and track real-time department assignment & resolution status.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: File Grievance Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <FileText className="h-4 w-4 text-blue-600" />
              Lodge a New Grievance
            </h2>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCitizenMode('existing')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  citizenMode === 'existing'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Existing Citizen
              </button>
              <button
                type="button"
                onClick={() => setCitizenMode('new')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  citizenMode === 'new'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                <UserPlus className="h-3 w-3" />
                New Citizen
              </button>
            </div>
          </div>

          {submittedComplaint && (
            <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold">Complaint Registered Successfully!</p>
                  <p className="mt-0.5">
                    Tracking ID:{' '}
                    <span className="font-mono font-semibold">
                      {submittedComplaint.complaintId}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onInspectComplaint(submittedComplaint)}
                className="shrink-0 rounded-lg bg-emerald-700 px-2.5 py-1 font-semibold text-white hover:bg-emerald-800"
              >
                Track
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {citizenMode === 'existing' ? (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Citizen Profile
                </label>
                <select
                  value={selectedCitizenId}
                  onChange={(e) => setSelectedCitizenId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  required
                >
                  <option value="" disabled>
                    Choose your profile
                  </option>
                  {citizens.map((c) => (
                    <option key={c.citizenId} value={c.citizenId}>
                      {c.name} — {c.email}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5">
                <p className="text-xs font-semibold text-blue-900">
                  New Citizen Registration
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Mobile Number"
                    value={newMobile}
                    onChange={(e) => setNewMobile(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    required
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  required
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Service Department
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                required
              >
                {departments.map((d) => (
                  <option key={d.departmentId} value={d.departmentId}>
                    {d.departmentName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Issue Summary
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Streetlights non-functional on Main Road"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Detailed Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide exact landmark, duration, and impact…"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting Grievance…' : 'Submit Grievance'}
            </button>
          </form>
        </div>

        {/* Right: Track Status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="mb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Clock className="h-4 w-4 text-blue-600" />
              Track Your Grievances
            </h2>
            <p className="text-xs text-slate-500">
              Showing complaints for selected citizen, or search any Complaint ID
            </p>
          </div>

          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              placeholder="Paste Complaint ID or title to track…"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="space-y-3">
            {citizenComplaints.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-xs text-slate-500">
                No complaints found for this citizen or tracking query.
              </div>
            ) : (
              citizenComplaints.map((c) => {
                const officer = resolveOfficer(c.officerId, officers);
                return (
                  <div
                    key={c.complaintId}
                    className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-slate-50/60"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={c.status} />
                          <span className="font-mono text-[11px] text-slate-400">
                            #{shortId(c.complaintId)}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                          {c.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {c.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectComplaint(c)}
                        className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                      >
                        Timeline
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                      <span>
                        Dept: {resolveDepartmentName(c.departmentId, departments)}
                      </span>
                      <span>
                        Officer: {officer ? officer.officerName : 'Pending assignment'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import type { Citizen, ComplaintStatus, Department, Officer } from '../types/ccms';

export function resolveDepartmentName(
  departmentIdOrName: string,
  departments: Department[]
): string {
  if (!departmentIdOrName) return 'Unassigned';
  const found = departments.find(
    (d) =>
      d.departmentId === departmentIdOrName ||
      d.departmentName.toLowerCase() === departmentIdOrName.toLowerCase()
  );
  if (found) return found.departmentName;
  if (departmentIdOrName === 'WATER_DEPT_01') return 'Water Supply Board';
  return departmentIdOrName;
}

export function resolveCitizen(
  citizenId: string,
  citizens: Citizen[]
): Citizen | undefined {
  return citizens.find((c) => c.citizenId === citizenId);
}

export function resolveOfficer(
  officerId: string | null,
  officers: Officer[]
): Officer | undefined {
  if (!officerId) return undefined;
  return officers.find((o) => o.officerId === officerId);
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function shortId(id: string): string {
  if (!id) return '—';
  return id.length > 10 ? `${id.slice(0, 6)}…${id.slice(-4)}` : id;
}

export const STATUS_META: Record<
  ComplaintStatus,
  { label: string; bg: string; text: string; dot: string; border: string }
> = {
  PENDING: {
    label: 'Pending',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
    border: 'border-amber-200',
  },
  ASSIGNED: {
    label: 'Assigned',
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    dot: 'bg-sky-500',
    border: 'border-sky-200',
  },
  RESOLVED: {
    label: 'Resolved',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200',
  },
};

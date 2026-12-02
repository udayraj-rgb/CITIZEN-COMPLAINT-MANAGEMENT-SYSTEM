import type {
  AuthUser,
  Citizen,
  Complaint,
  ComplaintHistory,
  ComplaintStatus,
  ConnectionMode,
  DashboardSummary,
  Department,
  Officer,
  UserRole,
} from '../types/ccms';
import { INITIAL_DEMO_DB, type DemoDatabase } from './mockData';

const DEMO_STORAGE_KEY = 'ccms_demo_db_v1';
const API_BASE_STORAGE_KEY = 'ccms_api_base_url';

function generateObjectId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function loadDemoDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDatabase;
      if (parsed && Array.isArray(parsed.complaints)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  const fresh = structuredClone(INITIAL_DEMO_DB);
  saveDemoDb(fresh);
  return fresh;
}

function saveDemoDb(db: DemoDatabase): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

export function resetDemoDb(): DemoDatabase {
  const fresh = structuredClone(INITIAL_DEMO_DB);
  saveDemoDb(fresh);
  return fresh;
}

export function getApiBaseUrl(): string {
  try {
    const stored = localStorage.getItem(API_BASE_STORAGE_KEY);
    if (stored !== null) return stored;
  } catch {
    // ignore
  }
  return import.meta.env.VITE_API_BASE_URL ?? '';
}

export function setApiBaseUrl(url: string): void {
  try {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (cleaned) {
      localStorage.setItem(API_BASE_STORAGE_KEY, cleaned);
    } else {
      localStorage.removeItem(API_BASE_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

function normalizeStatus(status: unknown): ComplaintStatus {
  const upper = String(status ?? 'PENDING').toUpperCase();
  if (upper === 'ASSIGNED') return 'ASSIGNED';
  if (upper === 'RESOLVED') return 'RESOLVED';
  return 'PENDING';
}

function normalizeCitizen(raw: Record<string, unknown>): Citizen {
  return {
    citizenId: String(raw.citizenId ?? raw._id ?? raw.id ?? ''),
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    mobile: String(raw.mobile ?? ''),
  };
}

function normalizeDepartment(raw: Record<string, unknown>): Department {
  return {
    departmentId: String(raw.departmentId ?? raw._id ?? raw.id ?? ''),
    departmentName: String(raw.departmentName ?? raw.name ?? ''),
  };
}

function normalizeOfficer(raw: Record<string, unknown>): Officer {
  return {
    officerId: String(raw.officerId ?? raw._id ?? raw.id ?? ''),
    officerName: String(raw.officerName ?? raw.name ?? ''),
    departmentId: String(raw.departmentId ?? ''),
  };
}

function normalizeComplaint(raw: Record<string, unknown>): Complaint {
  return {
    complaintId: String(raw.complaintId ?? raw._id ?? raw.id ?? ''),
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    status: normalizeStatus(raw.status),
    citizenId: String(raw.citizenId ?? ''),
    departmentId: String(raw.departmentId ?? ''),
    officerId: raw.officerId ? String(raw.officerId) : null,
  };
}

function normalizeHistory(raw: Record<string, unknown>): ComplaintHistory {
  return {
    historyId: String(raw.historyId ?? raw._id ?? raw.id ?? ''),
    complaintId: String(raw.complaintId ?? ''),
    status: normalizeStatus(raw.status),
    updatedDate: String(raw.updatedDate ?? new Date().toISOString()),
  };
}

function parseDashboardCount(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  try {
    const parsed = JSON.parse(trimmed);
    if (typeof parsed === 'number') return parsed;
    if (typeof parsed === 'object' && parsed !== null) {
      const firstNum = Object.values(parsed).find((v) => typeof v === 'number');
      if (typeof firstNum === 'number') return firstNum;
    }
  } catch {
    // Plain text like "Total Complaints Registered: 6"
  }
  const match = trimmed.match(/(\d+)\s*$/);
  return match ? Number(match[1]) : 0;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const base = getApiBaseUrl();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || `Request failed with status ${res.status}`);
  }

  const text = await res.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

export class CcmsApiClient {
  private mode: ConnectionMode;
  private token?: string;

  constructor(mode: ConnectionMode = 'live', token?: string) {
    this.mode = mode;
    this.token = token;
  }

  setMode(mode: ConnectionMode): void {
    this.mode = mode;
  }

  setToken(token?: string): void {
    this.token = token;
  }

  async checkBackendHealth(): Promise<boolean> {
    try {
      const base = getApiBaseUrl();
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 2200);
      const res = await fetch(`${base}/api/departments`, {
        method: 'GET',
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      return res.ok;
    } catch {
      return false;
    }
  }

  // ==================== AUTH ====================
  async register(payload: {
    username: string;
    password: string;
    role: UserRole;
  }): Promise<{ message: string; status: string }> {
    if (this.mode === 'demo') {
      return {
        message: `User '${payload.username}' registered successfully with role: ${payload.role}`,
        status: 'Success',
      };
    }
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async login(payload: {
    username: string;
    password: string;
  }): Promise<AuthUser & { message: string }> {
    if (this.mode === 'demo') {
      const role: UserRole = payload.username.toLowerCase().includes('officer')
        ? 'OFFICER'
        : payload.username.toLowerCase().includes('citizen')
          ? 'CITIZEN'
          : 'ADMIN';
      return {
        username: payload.username,
        role,
        token: 'demo-jwt-token',
        message: `User '${payload.username}' logged in successfully.`,
      };
    }
    const res = await request<{ message: string; status: string; token?: string; role?: UserRole }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return {
      username: payload.username,
      role: res.role ?? 'ADMIN',
      token: res.token,
      message: res.message,
    };
  }

  // ==================== CITIZENS ====================
  async getCitizens(): Promise<Citizen[]> {
    if (this.mode === 'demo') {
      return loadDemoDb().citizens;
    }
    const data = await request<Record<string, unknown>[]>('/api/citizens', {}, this.token);
    return data.map(normalizeCitizen);
  }

  async createCitizen(payload: Omit<Citizen, 'citizenId'>): Promise<Citizen> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const created: Citizen = { citizenId: generateObjectId(), ...payload };
      db.citizens.unshift(created);
      saveDemoDb(db);
      return created;
    }
    const data = await request<Record<string, unknown>>(
      '/api/citizens',
      { method: 'POST', body: JSON.stringify(payload) },
      this.token
    );
    return normalizeCitizen(data);
  }

  async updateCitizen(id: string, payload: Omit<Citizen, 'citizenId'>): Promise<Citizen> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const idx = db.citizens.findIndex((c) => c.citizenId === id);
      if (idx === -1) throw new Error('Citizen not found');
      db.citizens[idx] = { citizenId: id, ...payload };
      saveDemoDb(db);
      return db.citizens[idx];
    }
    const data = await request<Record<string, unknown>>(
      `/api/citizens/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      this.token
    );
    return normalizeCitizen(data);
  }

  async deleteCitizen(id: string): Promise<void> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      db.citizens = db.citizens.filter((c) => c.citizenId !== id);
      saveDemoDb(db);
      return;
    }
    await request(`/api/citizens/${id}`, { method: 'DELETE' }, this.token);
  }

  // ==================== DEPARTMENTS ====================
  async getDepartments(): Promise<Department[]> {
    if (this.mode === 'demo') {
      return loadDemoDb().departments;
    }
    const data = await request<Record<string, unknown>[]>('/api/departments', {}, this.token);
    return data.map(normalizeDepartment);
  }

  async createDepartment(payload: { departmentName: string }): Promise<Department> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const created: Department = {
        departmentId: generateObjectId(),
        departmentName: payload.departmentName,
      };
      db.departments.push(created);
      saveDemoDb(db);
      return created;
    }
    const data = await request<Record<string, unknown>>(
      '/api/departments',
      { method: 'POST', body: JSON.stringify(payload) },
      this.token
    );
    return normalizeDepartment(data);
  }

  async updateDepartment(id: string, payload: { departmentName: string }): Promise<Department> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const idx = db.departments.findIndex((d) => d.departmentId === id);
      if (idx === -1) throw new Error('Department not found');
      db.departments[idx] = { departmentId: id, ...payload };
      saveDemoDb(db);
      return db.departments[idx];
    }
    const data = await request<Record<string, unknown>>(
      `/api/departments/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      this.token
    );
    return normalizeDepartment(data);
  }

  async deleteDepartment(id: string): Promise<void> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      db.departments = db.departments.filter((d) => d.departmentId !== id);
      saveDemoDb(db);
      return;
    }
    await request(`/api/departments/${id}`, { method: 'DELETE' }, this.token);
  }

  // ==================== OFFICERS ====================
  async getOfficers(): Promise<Officer[]> {
    if (this.mode === 'demo') {
      return loadDemoDb().officers;
    }
    const data = await request<Record<string, unknown>[]>('/api/officers', {}, this.token);
    return data.map(normalizeOfficer);
  }

  async createOfficer(payload: Omit<Officer, 'officerId'>): Promise<Officer> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const created: Officer = { officerId: generateObjectId(), ...payload };
      db.officers.push(created);
      saveDemoDb(db);
      return created;
    }
    const data = await request<Record<string, unknown>>(
      '/api/officers',
      { method: 'POST', body: JSON.stringify(payload) },
      this.token
    );
    return normalizeOfficer(data);
  }

  async updateOfficer(id: string, payload: Omit<Officer, 'officerId'>): Promise<Officer> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const idx = db.officers.findIndex((o) => o.officerId === id);
      if (idx === -1) throw new Error('Officer not found');
      db.officers[idx] = { officerId: id, ...payload };
      saveDemoDb(db);
      return db.officers[idx];
    }
    const data = await request<Record<string, unknown>>(
      `/api/officers/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      this.token
    );
    return normalizeOfficer(data);
  }

  async deleteOfficer(id: string): Promise<void> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      db.officers = db.officers.filter((o) => o.officerId !== id);
      saveDemoDb(db);
      return;
    }
    await request(`/api/officers/${id}`, { method: 'DELETE' }, this.token);
  }

  // ==================== COMPLAINTS ====================
  async getComplaints(): Promise<Complaint[]> {
    if (this.mode === 'demo') {
      return loadDemoDb().complaints;
    }
    const data = await request<Record<string, unknown>[]>('/api/complaints', {}, this.token);
    return data.map(normalizeComplaint);
  }

  async getComplaintsByCitizen(citizenId: string): Promise<Complaint[]> {
    if (this.mode === 'demo') {
      return loadDemoDb().complaints.filter((c) => c.citizenId === citizenId);
    }
    const data = await request<Record<string, unknown>[]>(
      `/api/complaints/citizen/${citizenId}`,
      {},
      this.token
    );
    return data.map(normalizeComplaint);
  }

  async createComplaint(payload: {
    title: string;
    description: string;
    citizenId: string;
    departmentId: string;
  }): Promise<Complaint> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const complaintId = generateObjectId();
      const created: Complaint = {
        complaintId,
        title: payload.title,
        description: payload.description,
        status: 'PENDING',
        citizenId: payload.citizenId,
        departmentId: payload.departmentId,
        officerId: null,
      };
      db.complaints.unshift(created);
      db.history.push({
        historyId: generateObjectId(),
        complaintId,
        status: 'PENDING',
        updatedDate: new Date().toISOString().slice(0, 23),
      });
      saveDemoDb(db);
      return created;
    }
    const data = await request<Record<string, unknown>>(
      '/api/complaints',
      { method: 'POST', body: JSON.stringify(payload) },
      this.token
    );
    return normalizeComplaint(data);
  }

  async updateComplaint(
    id: string,
    payload: {
      title: string;
      description: string;
      citizenId: string;
      departmentId: string;
      status?: ComplaintStatus;
    }
  ): Promise<Complaint> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const idx = db.complaints.findIndex((c) => c.complaintId === id);
      if (idx === -1) throw new Error('Complaint not found');
      db.complaints[idx] = {
        ...db.complaints[idx],
        ...payload,
        status: payload.status ?? db.complaints[idx].status,
      };
      saveDemoDb(db);
      return db.complaints[idx];
    }
    const data = await request<Record<string, unknown>>(
      `/api/complaints/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      this.token
    );
    return normalizeComplaint(data);
  }

  async deleteComplaint(id: string): Promise<void> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      db.complaints = db.complaints.filter((c) => c.complaintId !== id);
      db.history = db.history.filter((h) => h.complaintId !== id);
      saveDemoDb(db);
      return;
    }
    await request(`/api/complaints/${id}`, { method: 'DELETE' }, this.token);
  }

  async assignComplaint(complaintId: string, officerId: string): Promise<Complaint> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const idx = db.complaints.findIndex((c) => c.complaintId === complaintId);
      if (idx === -1) throw new Error('Complaint not found');
      db.complaints[idx] = {
        ...db.complaints[idx],
        officerId,
        status: 'ASSIGNED',
      };
      db.history.push({
        historyId: generateObjectId(),
        complaintId,
        status: 'ASSIGNED',
        updatedDate: new Date().toISOString().slice(0, 23),
      });
      saveDemoDb(db);
      return db.complaints[idx];
    }
    const data = await request<Record<string, unknown>>(
      `/api/complaints/${complaintId}/assign/${officerId}`,
      { method: 'PUT' },
      this.token
    );
    return normalizeComplaint(data);
  }

  async updateComplaintStatus(complaintId: string, status: ComplaintStatus): Promise<Complaint> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const idx = db.complaints.findIndex((c) => c.complaintId === complaintId);
      if (idx === -1) throw new Error('Complaint not found');
      db.complaints[idx] = {
        ...db.complaints[idx],
        status,
      };
      db.history.push({
        historyId: generateObjectId(),
        complaintId,
        status,
        updatedDate: new Date().toISOString().slice(0, 23),
      });
      saveDemoDb(db);
      return db.complaints[idx];
    }
    const data = await request<Record<string, unknown>>(
      `/api/complaints/${complaintId}/status/${status}`,
      { method: 'PUT' },
      this.token
    );
    return normalizeComplaint(data);
  }

  async getComplaintHistory(complaintId: string): Promise<ComplaintHistory[]> {
    if (this.mode === 'demo') {
      return loadDemoDb()
        .history.filter((h) => h.complaintId === complaintId)
        .sort((a, b) => a.updatedDate.localeCompare(b.updatedDate));
    }
    const data = await request<Record<string, unknown>[]>(
      `/api/complaints/${complaintId}/history`,
      {},
      this.token
    );
    return data.map(normalizeHistory);
  }

  // ==================== DASHBOARD ====================
  async getDashboardSummary(): Promise<DashboardSummary> {
    if (this.mode === 'demo') {
      const db = loadDemoDb();
      const departmentWiseReport: Record<string, number> = {};
      for (const c of db.complaints) {
        departmentWiseReport[c.departmentId] =
          (departmentWiseReport[c.departmentId] ?? 0) + 1;
      }
      return {
        totalComplaints: db.complaints.length,
        pendingComplaints: db.complaints.filter((c) => c.status === 'PENDING').length,
        assignedComplaints: db.complaints.filter((c) => c.status === 'ASSIGNED').length,
        resolvedComplaints: db.complaints.filter((c) => c.status === 'RESOLVED').length,
        departmentWiseReport,
      };
    }

    const base = getApiBaseUrl();
    const fetchText = async (path: string): Promise<string> => {
      const res = await fetch(`${base}${path}`, {
        headers: this.token ? { Authorization: `Bearer ${this.token}` } : undefined,
      });
      if (!res.ok) throw new Error(`Dashboard request failed: ${path}`);
      return res.text();
    };

    const [totalRaw, pendingRaw, assignedRaw, resolvedRaw, deptReport] = await Promise.all([
      fetchText('/api/dashboard/total-complaints'),
      fetchText('/api/dashboard/pending-complaints'),
      fetchText('/api/dashboard/assigned-complaints'),
      fetchText('/api/dashboard/resolved-complaints'),
      request<Record<string, number>>('/api/dashboard/department-wise-report', {}, this.token),
    ]);

    return {
      totalComplaints: parseDashboardCount(totalRaw),
      pendingComplaints: parseDashboardCount(pendingRaw),
      assignedComplaints: parseDashboardCount(assignedRaw),
      resolvedComplaints: parseDashboardCount(resolvedRaw),
      departmentWiseReport: deptReport ?? {},
    };
  }
}

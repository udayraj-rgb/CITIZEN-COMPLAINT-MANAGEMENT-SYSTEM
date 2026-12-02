export type ComplaintStatus = 'PENDING' | 'ASSIGNED' | 'RESOLVED';

export type UserRole = 'ADMIN' | 'OFFICER' | 'CITIZEN';

export interface AuthUser {
  username: string;
  role: UserRole;
  token?: string;
}

export interface Citizen {
  citizenId: string;
  name: string;
  email: string;
  mobile: string;
}

export interface Department {
  departmentId: string;
  departmentName: string;
}

export interface Officer {
  officerId: string;
  officerName: string;
  departmentId: string;
}

export interface Complaint {
  complaintId: string;
  title: string;
  description: string;
  status: ComplaintStatus;
  citizenId: string;
  departmentId: string;
  officerId: string | null;
}

export interface ComplaintHistory {
  historyId: string;
  complaintId: string;
  status: ComplaintStatus;
  updatedDate: string;
}

export interface DashboardSummary {
  totalComplaints: number;
  pendingComplaints: number;
  assignedComplaints: number;
  resolvedComplaints: number;
  departmentWiseReport: Record<string, number>;
}

export type ConnectionMode = 'live' | 'demo';

export type NavTab =
  | 'dashboard'
  | 'complaints'
  | 'citizen-portal'
  | 'departments'
  | 'officers'
  | 'citizens';

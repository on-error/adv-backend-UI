// User types
export interface User {
  id: string;
  name: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

// Workspace types
export interface Workspace {
  id: string;
  name: string;
  userId: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface Membership {
  id: string;
  userId: string;
  workspaceId: string;
  role: 'ADMIN' | 'MEMBER' | 'GUEST';
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
  user?: User;
}

// Project types
export interface Project {
  id: string;
  name: string;
  workspaceId: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
  tasks?: Task[];
}

// Task types
export interface Task {
  id: string;
  title: string;
  description?: string;
  projectId: string;
  assignedTo: string;
  taskStatus: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  status: 'ACTIVE' | 'INACTIVE';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  assignee?: User;
}

// File types
export interface File {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  workspaceId: string;
  uploadedBy: string;
  status: 'ACTIVE' | 'INACTIVE';
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  type: 'EMAIL' | 'IN_APP';
  payload: any;
  status: 'PENDING' | 'SENT';
  createdAt: string;
  updatedAt: string;
}

// Audit Log types
export interface AuditLog {
  id: string;
  entity: string;
  entityId: string;
  action: string;
  userId: string;
  oldData: any;
  newData: any;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ApiResponse<T> {
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
  refreshToken: string;
  tokenExpiresIn: number;
}

// Form types
export interface CreateWorkspaceRequest {
  name: string;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  workspaceId: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  assignedTo: string;
  dueDate?: string;
  workspaceId: string;
  projectId: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  assignedTo?: string;
  dueDate?: string;
  workspaceId: string;
}

// Dashboard types
export interface DashboardStats {
  activeProjects: number;
  pendingTasks: number;
  completedToday: number;
  totalWorkspaces: number;
}

// Analytics types
export interface AnalyticsData {
  dailyActiveUsers: number[];
  projectActivity: number[];
  taskCompletionRate: number;
  workspaceStats: {
    totalProjects: number;
    activeUsers: number;
    pendingTasks: number;
  };
}

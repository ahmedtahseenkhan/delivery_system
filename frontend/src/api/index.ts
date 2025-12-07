import { api, withUserHeaders } from './client';
import {
  AuthResponse,
  Branch,
  Department,
  OrderDetail,
  OrderInput,
  OrderSummary,
  PermissionModule,
  Role,
  RolePermission,
  ServiceType,
  Status,
  StatusTransition,
  TransitionEvaluation,
  UserInput,
  UserRecord,
} from '../types';

export const fetchStatuses = async (serviceType?: ServiceType) => {
  const params = serviceType ? { serviceType } : undefined;
  const { data } = await api.get<Status[]>('/statuses', { params, ...withUserHeaders(serviceType) });
  return data;
};

export const createStatus = async (payload: Partial<Status>) => {
  const { data } = await api.post<Status>('/statuses', payload, withUserHeaders(payload.serviceTypes?.[0]));
  return data;
};

export const updateStatus = async (id: string, payload: Partial<Status>) => {
  const { data } = await api.put<Status>(`/statuses/${id}`, payload, withUserHeaders(payload.serviceTypes?.[0]));
  return data;
};

export const archiveStatus = async (id: string) => {
  await api.delete(`/statuses/${id}`, withUserHeaders());
};

export const fetchFlow = async (serviceType: ServiceType) => {
  const { data } = await api.get(`/flow/${serviceType}`, withUserHeaders(serviceType));
  return data as Array<Status & { outgoingTransitions: StatusTransition[] }>;
};

export const fetchTransitions = async () => {
  const { data } = await api.get<StatusTransition[]>('/transitions', withUserHeaders());
  return data;
};

export const createTransition = async (payload: Partial<StatusTransition>) => {
  const { data } = await api.post<StatusTransition>('/transitions', payload, withUserHeaders());
  return data;
};

export const evaluateTransitions = async (orderId: string, serviceType: ServiceType) => {
  const { data } = await api.post<TransitionEvaluation[]>(
    '/engine/evaluate',
    { orderId },
    withUserHeaders(serviceType),
  );
  return data;
};

export const executeTransition = async (
  params: { orderId: string; transitionId: string; notes?: string },
  serviceType: ServiceType,
) => {
  const { data } = await api.post(
    '/engine/execute',
    { ...params },
    withUserHeaders(serviceType),
  );
  return data as OrderSummary;
};

export const scanOrder = async (barcode: string, serviceType: ServiceType) => {
  const { data } = await api.post<{ order: OrderSummary; transitions: TransitionEvaluation[] }>(
    '/scanner/scan',
    { barcode },
    withUserHeaders(serviceType),
  );
  return data;
};

export const scannerTransition = async (
  params: { orderId: string; toStatusCode: string; notes?: string; inputs?: Record<string, any> },
  serviceType: ServiceType,
) => {
  const { data } = await api.post('/scanner/transition', params, withUserHeaders(serviceType));
  return data as OrderSummary;
};

export const fetchOrders = async (serviceType?: ServiceType) => {
  const params = serviceType ? { serviceType } : undefined;
  const { data } = await api.get<OrderSummary[]>('/orders', { params, ...withUserHeaders(serviceType) });
  return data;
};

export const fetchOrderDetail = async (orderId: string) => {
  const { data } = await api.get<OrderDetail>(`/orders/${orderId}`, withUserHeaders());
  return data;
};

export const createOrder = async (payload: OrderInput) => {
  const { data } = await api.post<OrderSummary>('/orders', payload, withUserHeaders(payload.serviceType));
  return data;
};

export const fetchBranches = async (search?: string) => {
  const params = search ? { search } : undefined;
  const { data } = await api.get<Branch[]>('/branches', { params, ...withUserHeaders() });
  return data;
};

export const upsertBranch = async (payload: Partial<Branch>) => {
  if (payload.id) {
    const { data } = await api.put<Branch>(`/branches/${payload.id}`, payload, withUserHeaders());
    return data;
  }
  const { data } = await api.post<Branch>('/branches', payload, withUserHeaders());
  return data;
};

export const deleteBranch = async (id: string) => {
  await api.delete(`/branches/${id}`, withUserHeaders());
};

export const fetchDepartments = async (branchId?: string) => {
  const params = branchId ? { branchId } : undefined;
  const { data } = await api.get<Department[]>('/departments', { params, ...withUserHeaders() });
  return data;
};

export const upsertDepartment = async (payload: Partial<Department>) => {
  if (payload.id) {
    const { data } = await api.put<Department>(`/departments/${payload.id}`, payload, withUserHeaders());
    return data;
  }
  const { data } = await api.post<Department>('/departments', payload, withUserHeaders());
  return data;
};

export const deleteDepartment = async (id: string) => {
  await api.delete(`/departments/${id}`, withUserHeaders());
};

export const fetchRoles = async (departmentId?: string) => {
  const params = departmentId ? { departmentId } : undefined;
  const { data } = await api.get<Role[]>('/roles', { params, ...withUserHeaders() });
  return data;
};

export const upsertRole = async (
  payload: Partial<Role> & { permissions?: RolePermission[]; departmentId?: string },
) => {
  if (payload.id) {
    const { data } = await api.put<Role>(`/roles/${payload.id}`, payload, withUserHeaders());
    return data;
  }
  const { data } = await api.post<Role>('/roles', payload, withUserHeaders());
  return data;
};

export const deleteRole = async (id: string) => {
  await api.delete(`/roles/${id}`, withUserHeaders());
};

export const fetchUsers = async (filters?: { branchId?: string; departmentId?: string; roleId?: string }) => {
  const { data } = await api.get<UserRecord[]>('/users', { params: filters, ...withUserHeaders() });
  return data;
};

export const createUserRecord = async (payload: UserInput & { password: string }) => {
  const { data } = await api.post<UserRecord>('/users', payload, withUserHeaders());
  return data;
};

export const updateUserRecord = async (id: string, payload: Partial<UserInput>) => {
  const { data } = await api.put<UserRecord>(`/users/${id}`, payload, withUserHeaders());
  return data;
};

export const deleteUserRecord = async (id: string) => {
  await api.delete(`/users/${id}`, withUserHeaders());
};

export const login = async (identifier: string, password: string) => {
  const { data } = await api.post<AuthResponse>('/auth/login', { identifier, password });
  return data;
};


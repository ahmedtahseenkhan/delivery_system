import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createUserRecord,
  deleteBranch,
  deleteDepartment,
  deleteRole,
  deleteUserRecord,
  fetchBranches,
  fetchDepartments,
  fetchRoles,
  fetchUsers,
  login,
  updateUserRecord,
  upsertBranch,
  upsertDepartment,
  upsertRole,
} from '../api';
import {
  Branch,
  Department,
  PermissionModule,
  Role,
  RolePermission,
  ServiceType,
  UserInput,
  UserRecord,
} from '../types';
import { SERVICE_LABELS, SERVICE_TYPES } from '../constants';

const permissionModules: PermissionModule[] = ['ORDERS', 'REPORTS', 'WORKFLOW', 'USERS'];

const defaultBranchForm = { id: undefined as string | undefined, name: '', location: '' };
const defaultDepartmentForm = {
  id: undefined as string | undefined,
  name: '',
  branchId: undefined as string | undefined,
  isGlobal: false,
};
const defaultRoleForm = {
  id: undefined as string | undefined,
  name: '',
  description: '',
  departmentId: '' as string | undefined,
  permissions: permissionModules.map((module) => ({
    module,
    canRead: true,
    canWrite: false,
    canExecute: false,
  })),
};

const defaultUserForm: UserInput & {
  id?: string;
  password?: string;
} = {
  email: '',
  username: '',
  password: '',
  firstName: '',
  lastName: '',
  branchId: '',
  departmentId: '',
  isActive: true,
  roleIds: [],
};

const UserManagementPage = () => {
  const queryClient = useQueryClient();
  const [branchForm, setBranchForm] = useState(defaultBranchForm);
  const [departmentForm, setDepartmentForm] = useState(defaultDepartmentForm);
  const [roleForm, setRoleForm] = useState(defaultRoleForm);
  const [userForm, setUserForm] = useState(defaultUserForm);
  const [userMode, setUserMode] = useState<'create' | 'edit'>('create');
  const [filters, setFilters] = useState<{ branchId?: string; departmentId?: string; roleId?: string }>({});

  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: () => fetchBranches(),
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => fetchDepartments(),
  });

  const { data: roles } = useQuery({
    queryKey: ['roles'],
    queryFn: () => fetchRoles(),
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['users', filters],
    queryFn: () => fetchUsers(filters),
  });

  const branchMutation = useMutation({
    mutationFn: () => upsertBranch(branchForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      setBranchForm(defaultBranchForm);
    },
  });

  const branchDeleteMutation = useMutation({
    mutationFn: (id: string) => deleteBranch(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['branches'] }),
  });

  const departmentMutation = useMutation({
    mutationFn: () => upsertDepartment(departmentForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setDepartmentForm(defaultDepartmentForm);
    },
  });

  const departmentDeleteMutation = useMutation({
    mutationFn: (id: string) => deleteDepartment(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['departments'] }),
  });

  const roleMutation = useMutation({
    mutationFn: () => upsertRole(roleForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setRoleForm(defaultRoleForm);
    },
  });

  const roleDeleteMutation = useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  });

  const userCreateMutation = useMutation({
    mutationFn: () => {
      if (userMode === 'edit' && userForm.id) {
        const { password, id, ...rest } = userForm;
        const payload: Partial<UserInput> = { ...rest };
        if (password) payload.password = password;
        return updateUserRecord(id, payload);
      }

      if (!userForm.password) throw new Error('Password required');
      return createUserRecord(userForm as UserInput & { password: string });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setUserForm(defaultUserForm);
      setUserMode('create');
    },
  });

  const userDeleteMutation = useMutation({
    mutationFn: (id: string) => deleteUserRecord(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  const handleBranchSubmit = (e: FormEvent) => {
    e.preventDefault();
    branchMutation.mutate();
  };

  const handleDepartmentSubmit = (e: FormEvent) => {
    e.preventDefault();
    departmentMutation.mutate();
  };

  const handleRoleSubmit = (e: FormEvent) => {
    e.preventDefault();
    roleMutation.mutate();
  };

  const handleUserSubmit = (e: FormEvent) => {
    e.preventDefault();
    userCreateMutation.mutate();
  };

  const editingUser = users?.find((u) => u.id === userForm.id);

  useEffect(() => {
    if (editingUser) {
      setUserMode('edit');
    }
  }, [editingUser]);

  const userList = useMemo(() => users ?? [], [users]);

  const toggleRolePermission = (index: number, field: keyof RolePermission) => {
    setRoleForm((prev) => {
      const next = [...prev.permissions];
      next[index] = { ...next[index], [field]: !next[index][field] };
      return { ...prev, permissions: next };
    });
  };

  const toggleUserRole = (roleId: string) => {
    setUserForm((prev) => {
      const exists = prev.roleIds.includes(roleId);
      return {
        ...prev,
        roleIds: exists ? prev.roleIds.filter((id) => id !== roleId) : [...prev.roleIds, roleId],
      };
    });
  };

  const startEditingUser = (user: UserRecord) => {
    setUserMode('edit');
    setUserForm({
      id: user.id,
      email: user.email,
      username: user.username ?? '',
      password: '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      branchId: user.branchId ?? '',
      departmentId: user.departmentId ?? '',
      isActive: user.isActive,
      roleIds: user.roles.map((r) => r.role.id),
    });
  };

  const resetUserForm = () => {
    setUserMode('create');
    setUserForm(defaultUserForm);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card">
        <h3>Branches</h3>
        <form onSubmit={handleBranchSubmit} className="form-grid" style={{ marginTop: '1rem' }}>
          <label>
            Name
            <input value={branchForm.name} onChange={(e) => setBranchForm((prev) => ({ ...prev, name: e.target.value }))} />
          </label>
          <label>
            Location
            <input
              value={branchForm.location}
              onChange={(e) => setBranchForm((prev) => ({ ...prev, location: e.target.value }))}
            />
          </label>
          <div style={{ gridColumn: '1 / -1' }}>
            <button className="primary-btn" type="submit" disabled={!branchForm.name}>
              {branchForm.id ? 'Update Branch' : 'Add Branch'}
            </button>
            {branchForm.id && (
              <button type="button" style={{ marginLeft: '1rem' }} onClick={() => setBranchForm(defaultBranchForm)}>
                Cancel
              </button>
            )}
          </div>
        </form>
        <table className="table" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {branches?.map((branch) => (
              <tr key={branch.id}>
                <td>{branch.name}</td>
                <td>{branch.location ?? '—'}</td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setBranchForm({ id: branch.id, name: branch.name, location: branch.location ?? '' })
                    }
                    style={{ marginRight: '0.5rem' }}
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => branchDeleteMutation.mutate(branch.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {(branches?.length ?? 0) === 0 && (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center' }}>
                  No branches yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Departments</h3>
        <form onSubmit={handleDepartmentSubmit} className="form-grid" style={{ marginTop: '1rem' }}>
          <label>
            Name
            <input
              value={departmentForm.name}
              onChange={(e) => setDepartmentForm((prev) => ({ ...prev, name: e.target.value }))}
            />
          </label>
          <label>
            Branch
            <select
              value={departmentForm.branchId ?? ''}
              onChange={(e) =>
                setDepartmentForm((prev) => ({ ...prev, branchId: e.target.value || undefined }))
              }
            >
              <option value="">Global</option>
              {branches?.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Global?
            <select
              value={departmentForm.isGlobal ? 'true' : 'false'}
              onChange={(e) => setDepartmentForm((prev) => ({ ...prev, isGlobal: e.target.value === 'true' }))}
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </label>
          <div style={{ gridColumn: '1 / -1' }}>
            <button className="primary-btn" type="submit" disabled={!departmentForm.name}>
              {departmentForm.id ? 'Update Department' : 'Add Department'}
            </button>
            {departmentForm.id && (
              <button type="button" style={{ marginLeft: '1rem' }} onClick={() => setDepartmentForm(defaultDepartmentForm)}>
                Cancel
              </button>
            )}
          </div>
        </form>
        <table className="table" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Branch</th>
              <th>Scope</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {departments?.map((dept) => (
              <tr key={dept.id}>
                <td>{dept.name}</td>
                <td>{dept.branch?.name ?? 'Global'}</td>
                <td>{dept.isGlobal ? 'Global' : 'Branch'}</td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setDepartmentForm({
                        id: dept.id,
                        name: dept.name,
                        branchId: dept.branchId ?? undefined,
                        isGlobal: dept.isGlobal,
                      })
                    }
                    style={{ marginRight: '0.5rem' }}
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => departmentDeleteMutation.mutate(dept.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {(departments?.length ?? 0) === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center' }}>
                  No departments yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Roles & Permissions</h3>
        <form onSubmit={handleRoleSubmit} className="form-grid" style={{ marginTop: '1rem' }}>
          <label>
            Name
            <input value={roleForm.name} onChange={(e) => setRoleForm((prev) => ({ ...prev, name: e.target.value }))} />
          </label>
          <label>
            Department
            <select
              value={roleForm.departmentId ?? ''}
              onChange={(e) => setRoleForm((prev) => ({ ...prev, departmentId: e.target.value || undefined }))}
            >
              <option value="">Select department</option>
              {departments?.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </label>
          <label style={{ gridColumn: '1 / -1' }}>
            Description
            <textarea
              rows={2}
              value={roleForm.description}
              onChange={(e) => setRoleForm((prev) => ({ ...prev, description: e.target.value }))}
            />
          </label>
          <div style={{ gridColumn: '1 / -1' }}>
            <small style={{ fontWeight: 600 }}>Permissions</small>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
              {roleForm.permissions.map((perm, index) => (
                <div
                  key={perm.module}
                  style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.75rem' }}
                >
                  <strong>{perm.module}</strong>
                  <div style={{ display: 'flex', flexDirection: 'column', marginTop: '0.5rem', gap: '0.25rem' }}>
                    {(['canRead', 'canWrite', 'canExecute'] as const).map((field) => (
                      <label key={field} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <input
                          type="checkbox"
                          checked={perm[field]}
                          onChange={() => toggleRolePermission(index, field)}
                        />
                        {field.replace('can', '')}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button className="primary-btn" type="submit" disabled={!roleForm.name || !roleForm.departmentId}>
              {roleForm.id ? 'Update Role' : 'Add Role'}
            </button>
            {roleForm.id && (
              <button type="button" style={{ marginLeft: '1rem' }} onClick={() => setRoleForm(defaultRoleForm)}>
                Cancel
              </button>
            )}
          </div>
        </form>
        <table className="table" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Department</th>
              <th>Permissions</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {roles?.map((role) => (
              <tr key={role.id}>
                <td>{role.name}</td>
                <td>{role.department?.name}</td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                    {role.permissions.map((perm) => (
                      <span key={`${role.id}-${perm.module}`} className="badge">
                        {perm.module}
                      </span>
                    ))}
                  </div>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setRoleForm({
                        id: role.id,
                        name: role.name,
                        description: role.description ?? '',
                        departmentId: role.departmentId,
                        permissions: role.permissions,
                      })
                    }
                    style={{ marginRight: '0.5rem' }}
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => roleDeleteMutation.mutate(role.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {(roles?.length ?? 0) === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center' }}>
                  No roles yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Users</h3>
        <form onSubmit={handleUserSubmit} className="form-grid" style={{ marginTop: '1rem' }}>
          <label>
            Email
            <input value={userForm.email} onChange={(e) => setUserForm((prev) => ({ ...prev, email: e.target.value }))} />
          </label>
          <label>
            Username
            <input
              value={userForm.username}
              onChange={(e) => setUserForm((prev) => ({ ...prev, username: e.target.value }))}
            />
          </label>
          <label>
            Password {userMode === 'create' ? '' : '(leave blank to keep)'}
            <input
              type="password"
              value={userForm.password}
              onChange={(e) => setUserForm((prev) => ({ ...prev, password: e.target.value }))}
              placeholder={userMode === 'create' ? 'Min 8 characters' : 'Optional'}
            />
          </label>
          <label>
            First Name
            <input
              value={userForm.firstName}
              onChange={(e) => setUserForm((prev) => ({ ...prev, firstName: e.target.value }))}
            />
          </label>
          <label>
            Last Name
            <input
              value={userForm.lastName}
              onChange={(e) => setUserForm((prev) => ({ ...prev, lastName: e.target.value }))}
            />
          </label>
          <label>
            Branch
            <select
              value={userForm.branchId ?? ''}
              onChange={(e) => setUserForm((prev) => ({ ...prev, branchId: e.target.value || undefined }))}
            >
              <option value="">Select branch</option>
              {branches?.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Department
            <select
              value={userForm.departmentId ?? ''}
              onChange={(e) => setUserForm((prev) => ({ ...prev, departmentId: e.target.value || undefined }))}
            >
              <option value="">Select department</option>
              {departments?.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Active
            <select
              value={userForm.isActive ? 'true' : 'false'}
              onChange={(e) => setUserForm((prev) => ({ ...prev, isActive: e.target.value === 'true' }))}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </label>
          <div style={{ gridColumn: '1 / -1' }}>
            <small>Roles</small>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {roles?.map((role) => (
                <label key={role.id} style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    checked={userForm.roleIds.includes(role.id)}
                    onChange={() => toggleUserRole(role.id)}
                  />
                  {role.name}
                </label>
              ))}
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button
              className="primary-btn"
              type="submit"
              disabled={!userForm.email || (userMode === 'create' && !userForm.password)}
            >
              {userMode === 'create' ? 'Create User' : 'Update User'}
            </button>
            {userMode === 'edit' && (
              <button type="button" style={{ marginLeft: '1rem' }} onClick={resetUserForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <label>
            Filter Branch
            <select
              value={filters.branchId ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, branchId: e.target.value || undefined }))}
            >
              <option value="">All</option>
              {branches?.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Filter Department
            <select
              value={filters.departmentId ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, departmentId: e.target.value || undefined }))}
            >
              <option value="">All</option>
              {departments?.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Filter Role
            <select
              value={filters.roleId ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, roleId: e.target.value || undefined }))}
            >
              <option value="">All</option>
              {roles?.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {usersLoading ? (
          <p>Loading users...</p>
        ) : (
          <table className="table" style={{ marginTop: '1rem' }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Branch</th>
                <th>Department</th>
                <th>Roles</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {userList.map((user) => (
                <tr key={user.id}>
                  <td>{[user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || '—'}</td>
                  <td>{user.email}</td>
                  <td>{user.branch?.name ?? '—'}</td>
                  <td>{user.department?.name ?? '—'}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                      {user.roles.map((assignment) => (
                        <span key={assignment.id} className="badge">
                          {assignment.role.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{user.isActive ? 'Active' : 'Inactive'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" onClick={() => startEditingUser(user)} style={{ marginRight: '0.5rem' }}>
                      Edit
                    </button>
                    <button type="button" onClick={() => userDeleteMutation.mutate(user.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {userList.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center' }}>
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default UserManagementPage;


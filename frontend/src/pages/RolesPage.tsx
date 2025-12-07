import React, { useState, useEffect } from 'react';
import { fetchRoles, fetchDepartments, upsertRole, deleteRole } from '../api';
import { Role, Department, PermissionModule } from '../types';
import './RolesPage.css';

const PERMISSION_MODULES: PermissionModule[] = ['ORDERS', 'REPORTS', 'WORKFLOW', 'USERS'];

const RolesPage: React.FC = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        departmentId: '',
        permissions: PERMISSION_MODULES.map((module) => ({
            module,
            canRead: false,
            canWrite: false,
            canExecute: false,
        })),
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [rolesData, deptData] = await Promise.all([fetchRoles(), fetchDepartments()]);
            setRoles(rolesData);
            setDepartments(deptData);
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingRole(null);
        setFormData({
            name: '',
            description: '',
            departmentId: departments[0]?.id || '',
            permissions: PERMISSION_MODULES.map((module) => ({
                module,
                canRead: false,
                canWrite: false,
                canExecute: false,
            })),
        });
        setShowModal(true);
    };

    const handleEdit = (role: Role) => {
        setEditingRole(role);
        setFormData({
            name: role.name,
            description: role.description || '',
            departmentId: role.departmentId,
            permissions: PERMISSION_MODULES.map((module) => {
                const existing = role.permissions?.find((p) => p.module === module);
                return {
                    module,
                    canRead: existing?.canRead || false,
                    canWrite: existing?.canWrite || false,
                    canExecute: existing?.canExecute || false,
                };
            }),
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                id: editingRole?.id,
            };
            await upsertRole(payload);
            await loadData();
            setShowModal(false);
        } catch (error) {
            console.error('Failed to save role:', error);
            alert('Failed to save role');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this role?')) return;
        try {
            await deleteRole(id);
            await loadData();
        } catch (error) {
            console.error('Failed to delete role:', error);
            alert('Failed to delete role');
        }
    };

    const togglePermission = (moduleIndex: number, field: 'canRead' | 'canWrite' | 'canExecute') => {
        setFormData((prev) => ({
            ...prev,
            permissions: prev.permissions.map((p, i) =>
                i === moduleIndex ? { ...p, [field]: !p[field] } : p
            ),
        }));
    };

    if (loading) {
        return <div className="loading">Loading roles...</div>;
    }

    return (
        <div className="roles-page">
            <div className="page-header">
                <h1>Role Management</h1>
                <button onClick={handleCreate} className="btn-primary">
                    Create New Role
                </button>
            </div>

            <div className="roles-grid">
                {roles.map((role) => (
                    <div key={role.id} className="role-card">
                        <div className="role-header">
                            <div>
                                <h3>{role.name}</h3>
                                <p className="role-description">{role.description}</p>
                                <p className="role-department">
                                    Department: {departments.find((d) => d.id === role.departmentId)?.name || 'Unknown'}
                                </p>
                            </div>
                            <div className="role-actions">
                                <button onClick={() => handleEdit(role)} className="btn-edit">
                                    Edit
                                </button>
                                <button onClick={() => handleDelete(role.id)} className="btn-delete">
                                    Delete
                                </button>
                            </div>
                        </div>

                        <div className="permissions-summary">
                            <h4>Permissions:</h4>
                            <div className="permission-badges">
                                {role.permissions?.map((perm) => (
                                    <div key={perm.module} className="permission-badge">
                                        <span className="module-name">{perm.module}</span>
                                        <div className="permission-flags">
                                            {perm.canRead && <span className="flag read">R</span>}
                                            {perm.canWrite && <span className="flag write">W</span>}
                                            {perm.canExecute && <span className="flag execute">E</span>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingRole ? 'Edit Role' : 'Create New Role'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Role Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={3}
                                />
                            </div>

                            <div className="form-group">
                                <label>Department *</label>
                                <select
                                    value={formData.departmentId}
                                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                                    required
                                >
                                    {departments.map((dept) => (
                                        <option key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Module Permissions</label>
                                <div className="permissions-table">
                                    <div className="permissions-header">
                                        <span>Module</span>
                                        <span>Read</span>
                                        <span>Write</span>
                                        <span>Execute</span>
                                    </div>
                                    {formData.permissions.map((perm, index) => (
                                        <div key={perm.module} className="permission-row">
                                            <span className="module-label">{perm.module}</span>
                                            <label className="checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={perm.canRead}
                                                    onChange={() => togglePermission(index, 'canRead')}
                                                />
                                            </label>
                                            <label className="checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={perm.canWrite}
                                                    onChange={() => togglePermission(index, 'canWrite')}
                                                />
                                            </label>
                                            <label className="checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={perm.canExecute}
                                                    onChange={() => togglePermission(index, 'canExecute')}
                                                />
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    {editingRole ? 'Update Role' : 'Create Role'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RolesPage;

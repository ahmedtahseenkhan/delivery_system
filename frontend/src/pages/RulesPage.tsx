import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ruleApi } from '../api/rules';
import { Rule } from '../types';
import './RulesPage.css';

export default function RulesPage() {
    const queryClient = useQueryClient();
    const [selectedRule, setSelectedRule] = useState<Rule | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [tableContext, setTableContext] = useState('Order');
    const [fieldContext, setFieldContext] = useState('status');

    // Fetch all rules
    const { data: rules = [], isLoading } = useQuery({
        queryKey: ['rules'],
        queryFn: () => ruleApi.listRules(),
    });

    // Filter rules by context
    const filteredRules = rules.filter(
        rule => rule.tableName === tableContext && rule.fieldName === fieldContext
    );

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: (id: string) => ruleApi.deleteRule(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['rules'] });
        },
    });

    // Toggle active status
    const toggleActiveMutation = useMutation({
        mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
            ruleApi.updateRule(id, { isActive }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['rules'] });
        },
    });

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this rule?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleToggleActive = (rule: Rule) => {
        toggleActiveMutation.mutate({ id: rule.id, isActive: !rule.isActive });
    };

    if (isLoading) {
        return <div className="loading">Loading rules...</div>;
    }

    return (
        <div className="rules-page">
            <div className="rules-header">
                <h1>Rule Management</h1>
                <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
                    + New Rule
                </button>
            </div>

            <div className="context-selector">
                <div className="context-group">
                    <label>Table</label>
                    <select value={tableContext} onChange={(e) => setTableContext(e.target.value)}>
                        <option value="Order">Order</option>
                        <option value="Shipment">Shipment</option>
                        <option value="User">User</option>
                    </select>
                </div>
                <div className="context-group">
                    <label>Field</label>
                    <select value={fieldContext} onChange={(e) => setFieldContext(e.target.value)}>
                        <option value="status">Status</option>
                        <option value="approvalState">Approval State</option>
                    </select>
                </div>
            </div>

            <div className="rules-stats">
                <div className="stat-card">
                    <div className="stat-value">{filteredRules.length}</div>
                    <div className="stat-label">Total Rules</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{filteredRules.filter(r => r.isActive).length}</div>
                    <div className="stat-label">Active</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{filteredRules.filter(r => !r.isActive).length}</div>
                    <div className="stat-label">Inactive</div>
                </div>
            </div>

            <div className="rules-list">
                {filteredRules.length === 0 ? (
                    <div className="empty-state">
                        <p>No rules found for {tableContext}.{fieldContext}. Create your first rule to get started!</p>
                    </div>
                ) : (
                    filteredRules.map((rule) => (
                        <div key={rule.id} className={`rule-card ${!rule.isActive ? 'inactive' : ''}`}>
                            <div className="rule-header">
                                <div className="rule-title">
                                    <h3>{rule.name}</h3>
                                    <span className={`status-badge ${rule.isActive ? 'active' : 'inactive'}`}>
                                        {rule.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <div className="rule-actions">
                                    <button
                                        className="btn-icon"
                                        onClick={() => handleToggleActive(rule)}
                                        title={rule.isActive ? 'Deactivate' : 'Activate'}
                                    >
                                        {rule.isActive ? '⏸' : '▶'}
                                    </button>
                                    <button
                                        className="btn-icon"
                                        onClick={() => setSelectedRule(rule)}
                                        title="View details"
                                    >
                                        👁
                                    </button>
                                    <button
                                        className="btn-icon danger"
                                        onClick={() => handleDelete(rule.id)}
                                        title="Delete"
                                    >
                                        🗑
                                    </button>
                                </div>
                            </div>

                            {rule.description && (
                                <p className="rule-description">{rule.description}</p>
                            )}

                            <div className="rule-meta">
                                <div className="meta-item">
                                    <span className="meta-label">Transition:</span>
                                    <span className="meta-value">
                                        <code>{rule.fromStatus}</code> → <code>{rule.toStatus}</code>
                                    </span>
                                </div>
                                <div className="meta-item">
                                    <span className="meta-label">Priority:</span>
                                    <span className="meta-value">{rule.priority}</span>
                                </div>
                                <div className="meta-item">
                                    <span className="meta-label">Conditions:</span>
                                    <span className="meta-value">
                                        {rule.conditions?.conditions?.length ?
                                            `${rule.conditions.conditions.length} condition(s)` :
                                            'None'}
                                    </span>
                                </div>
                                <div className="meta-item">
                                    <span className="meta-label">Actions:</span>
                                    <span className="meta-value">
                                        {rule.actions?.actions?.length || 0} action(s)
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {selectedRule && (
                <RuleDetailModal
                    rule={selectedRule}
                    onClose={() => setSelectedRule(null)}
                />
            )}

            {showCreateModal && (
                <CreateRuleModal onClose={() => setShowCreateModal(false)} />
            )}
        </div>
    );
}

// Rule Detail Modal Component
function RuleDetailModal({ rule, onClose }: { rule: Rule; onClose: () => void }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{rule.name}</h2>
                    <button className="btn-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    {rule.description && (
                        <div className="detail-section">
                            <h3>Description</h3>
                            <p>{rule.description}</p>
                        </div>
                    )}

                    <div className="detail-section">
                        <h3>Transition</h3>
                        <p>
                            <code>{rule.fromStatus}</code> → <code>{rule.toStatus}</code>
                        </p>
                    </div>

                    <div className="detail-section">
                        <h3>Conditions</h3>
                        {rule.conditions ? (
                            <pre className="code-block">
                                {JSON.stringify(rule.conditions, null, 2)}
                            </pre>
                        ) : (
                            <p className="text-muted">No conditions</p>
                        )}
                    </div>

                    <div className="detail-section">
                        <h3>Actions</h3>
                        <pre className="code-block">
                            {JSON.stringify(rule.actions?.actions || [], null, 2)}
                        </pre>
                    </div>

                    <div className="detail-section">
                        <h3>Metadata</h3>
                        <div className="metadata-grid">
                            <div>
                                <strong>Priority:</strong> {rule.priority}
                            </div>
                            <div>
                                <strong>Status:</strong> {rule.isActive ? 'Active' : 'Inactive'}
                            </div>
                            <div>
                                <strong>Created:</strong> {new Date(rule.createdAt).toLocaleString()}
                            </div>
                            <div>
                                <strong>Updated:</strong> {new Date(rule.updatedAt).toLocaleString()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Create Rule Modal Component
function CreateRuleModal({ onClose }: { onClose: () => void }) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        fromStatus: '',
        toStatus: '',
        priority: 0,
    });
    const [conditions, setConditions] = useState<any[]>([]);
    const [actions, setActions] = useState<any[]>([{ type: 'create_log', params: { message: '' } }]);

    // Fetch statuses for dropdowns
    const { data: statuses = [] } = useQuery({
        queryKey: ['statuses'],
        queryFn: () => import('../api').then(api => api.fetchStatuses()),
    });

    const createMutation = useMutation({
        mutationFn: (data: any) => ruleApi.createRule(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['rules'] });
            onClose();
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Build condition group if conditions exist
        const conditionGroup = conditions.length > 0 ? {
            op: 'AND' as const,
            conditions: conditions.map(c => ({
                leftOperand: c.field,
                operator: c.operator,
                rightOperand: c.value
            }))
        } : undefined;

        createMutation.mutate({
            ...formData,
            conditions: conditionGroup,
            actions: actions.filter(a => a.type && (a.type !== 'create_log' || a.params.message)),
        });
    };

    const addCondition = () => {
        setConditions([...conditions, { field: 'order.isPaid', operator: 'equals', value: '' }]);
    };

    const removeCondition = (index: number) => {
        setConditions(conditions.filter((_, i) => i !== index));
    };

    const updateCondition = (index: number, field: string, value: any) => {
        const updated = [...conditions];
        updated[index] = { ...updated[index], [field]: value };
        setConditions(updated);
    };

    const addAction = () => {
        setActions([...actions, { type: 'create_log', params: { message: '' } }]);
    };

    const removeAction = (index: number) => {
        if (actions.length > 1) {
            setActions(actions.filter((_, i) => i !== index));
        }
    };

    const updateAction = (index: number, field: string, value: any) => {
        const updated = [...actions];
        if (field === 'type') {
            updated[index] = { type: value, params: value === 'create_log' ? { message: '' } : {} };
        } else {
            updated[index] = { ...updated[index], params: { ...updated[index].params, [field]: value } };
        }
        setActions(updated);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Create New Rule</h2>
                    <button className="btn-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-body">
                    <div className="form-group">
                        <label>Rule Name *</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            placeholder="e.g., Paid Weekday Orders"
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Optional description"
                            rows={2}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>From Status *</label>
                            <select
                                value={formData.fromStatus}
                                onChange={(e) => setFormData({ ...formData, fromStatus: e.target.value })}
                                required
                            >
                                <option value="">Select status...</option>
                                <option value="any">Any Status</option>
                                {statuses.map(status => (
                                    <option key={status.id} value={status.code}>
                                        {status.name} ({status.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>To Status *</label>
                            <select
                                value={formData.toStatus}
                                onChange={(e) => setFormData({ ...formData, toStatus: e.target.value })}
                                required
                            >
                                <option value="">Select status...</option>
                                <option value="any">Any Status</option>
                                {statuses.map(status => (
                                    <option key={status.id} value={status.code}>
                                        {status.name} ({status.code})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Priority</label>
                        <input
                            type="number"
                            value={formData.priority}
                            onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                            min="0"
                        />
                        <small>Lower numbers = higher priority</small>
                    </div>

                    {/* Conditions Section */}
                    <div className="form-section">
                        <div className="section-header">
                            <h3>Conditions (Optional)</h3>
                            <button type="button" className="btn-secondary small" onClick={addCondition}>
                                + Add Condition
                            </button>
                        </div>
                        {conditions.map((condition, index) => (
                            <div key={index} className="condition-row">
                                <select
                                    value={condition.field}
                                    onChange={(e) => updateCondition(index, 'field', e.target.value)}
                                >
                                    <option value="order.isPaid">Is Paid</option>
                                    <option value="order.codAmount">COD Amount</option>
                                    <option value="order.branchId">Branch ID</option>
                                    <option value="order.serviceType">Service Type</option>
                                </select>
                                <select
                                    value={condition.operator}
                                    onChange={(e) => updateCondition(index, 'operator', e.target.value)}
                                >
                                    <option value="equals">Equals</option>
                                    <option value="not_equals">Not Equals</option>
                                    <option value="greater_than">Greater Than</option>
                                    <option value="less_than">Less Than</option>
                                    <option value="contains">Contains</option>
                                </select>
                                <input
                                    type="text"
                                    value={condition.value}
                                    onChange={(e) => updateCondition(index, 'value', e.target.value)}
                                    placeholder="Value"
                                />
                                <button
                                    type="button"
                                    className="btn-icon danger"
                                    onClick={() => removeCondition(index)}
                                >
                                    🗑
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Actions Section */}
                    <div className="form-section">
                        <div className="section-header">
                            <h3>Actions *</h3>
                            <button type="button" className="btn-secondary small" onClick={addAction}>
                                + Add Action
                            </button>
                        </div>
                        {actions.map((action, index) => (
                            <div key={index} className="action-row">
                                <select
                                    value={action.type}
                                    onChange={(e) => updateAction(index, 'type', e.target.value)}
                                    required
                                >
                                    <option value="create_log">Create Log</option>
                                    <option value="update_field">Update Field</option>
                                    <option value="run_function">Run Function</option>
                                </select>

                                {action.type === 'create_log' && (
                                    <input
                                        type="text"
                                        value={action.params.message || ''}
                                        onChange={(e) => updateAction(index, 'message', e.target.value)}
                                        placeholder="Log message"
                                        required
                                    />
                                )}

                                {action.type === 'update_field' && (
                                    <input
                                        type="text"
                                        value={JSON.stringify(action.params.fields || {})}
                                        onChange={(e) => {
                                            try {
                                                updateAction(index, 'fields', JSON.parse(e.target.value));
                                            } catch { }
                                        }}
                                        placeholder='{"fieldName": "value"}'
                                    />
                                )}

                                {action.type === 'run_function' && (
                                    <>
                                        <input
                                            type="text"
                                            value={action.params.name || ''}
                                            onChange={(e) => updateAction(index, 'name', e.target.value)}
                                            placeholder="Function name"
                                        />
                                        <input
                                            type="text"
                                            value={JSON.stringify(action.params.args || [])}
                                            onChange={(e) => {
                                                try {
                                                    updateAction(index, 'args', JSON.parse(e.target.value));
                                                } catch { }
                                            }}
                                            placeholder="[arg1, arg2]"
                                        />
                                    </>
                                )}

                                {actions.length > 1 && (
                                    <button
                                        type="button"
                                        className="btn-icon danger"
                                        onClick={() => removeAction(index)}
                                    >
                                        🗑
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={createMutation.isPending}>
                            {createMutation.isPending ? 'Creating...' : 'Create Rule'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ruleApi } from '../api/rules';
import { Rule } from '../types';
import './RulesPage.css';

export default function RulesPage() {
    const queryClient = useQueryClient();
    const [selectedRule, setSelectedRule] = useState<Rule | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Fetch all rules
    const { data: rules = [], isLoading } = useQuery({
        queryKey: ['rules'],
        queryFn: () => ruleApi.listRules(),
    });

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

            <div className="rules-stats">
                <div className="stat-card">
                    <div className="stat-value">{rules.length}</div>
                    <div className="stat-label">Total Rules</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{rules.filter(r => r.isActive).length}</div>
                    <div className="stat-label">Active</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{rules.filter(r => !r.isActive).length}</div>
                    <div className="stat-label">Inactive</div>
                </div>
            </div>

            <div className="rules-list">
                {rules.length === 0 ? (
                    <div className="empty-state">
                        <p>No rules found. Create your first rule to get started!</p>
                    </div>
                ) : (
                    rules.map((rule) => (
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
                                        {rule.conditions ?
                                            `${rule.conditions.conditions.length} condition(s)` :
                                            'None'}
                                    </span>
                                </div>
                                <div className="meta-item">
                                    <span className="meta-label">Actions:</span>
                                    <span className="meta-value">
                                        {rule.actions.actions.length} action(s)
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
                            {JSON.stringify(rule.actions.actions, null, 2)}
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

// Create Rule Modal Component (simplified for now)
function CreateRuleModal({ onClose }: { onClose: () => void }) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        fromStatus: '',
        toStatus: '',
        priority: 0,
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
        createMutation.mutate({
            ...formData,
            actions: [{
                type: 'create_log',
                params: { message: 'Rule executed' }
            }],
        });
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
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
                            rows={3}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>From Status *</label>
                            <input
                                type="text"
                                value={formData.fromStatus}
                                onChange={(e) => setFormData({ ...formData, fromStatus: e.target.value })}
                                required
                                placeholder="e.g., pending"
                            />
                        </div>

                        <div className="form-group">
                            <label>To Status *</label>
                            <input
                                type="text"
                                value={formData.toStatus}
                                onChange={(e) => setFormData({ ...formData, toStatus: e.target.value })}
                                required
                                placeholder="e.g., shipped"
                            />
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

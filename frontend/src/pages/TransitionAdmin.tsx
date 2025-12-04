import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTransition, fetchStatuses, fetchTransitions } from '../api';
import { SERVICE_LABELS, SERVICE_TYPES } from '../constants';
import { ServiceType } from '../types';

const defaultState = {
  fromStatusId: '',
  toStatusId: '',
  serviceTypes: ['NORMAL'] as ServiceType[],
  sortOrder: 0,
  permissionTags: '',
  validationMsg: '',
};

const TransitionAdmin = () => {
  const [form, setForm] = useState(defaultState);
  const queryClient = useQueryClient();

  const { data: statuses } = useQuery({
    queryKey: ['all-statuses'],
    queryFn: () => fetchStatuses(),
  });

  const { data: transitions } = useQuery({
    queryKey: ['transitions'],
    queryFn: () => fetchTransitions(),
  });

  useEffect(() => {
    if (!form.fromStatusId && statuses?.length) {
      setForm((prev) => ({ ...prev, fromStatusId: statuses[0].id }));
    }
    if (!form.toStatusId && statuses?.[1]) {
      setForm((prev) => ({ ...prev, toStatusId: statuses[1].id }));
    }
  }, [statuses]);

  const createMutation = useMutation({
    mutationFn: () =>
      createTransition({
        ...form,
        permissionTags: form.permissionTags
          ? form.permissionTags.split(',').map((tag) => tag.trim()).filter(Boolean)
          : [],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transitions'] });
      setForm(defaultState);
    },
  });

  const disabled = useMemo(() => {
    return !form.fromStatusId || !form.toStatusId || !form.serviceTypes.length || createMutation.isPending;
  }, [form, createMutation.isPending]);

  const toggleService = (type: ServiceType) => {
    setForm((prev) => {
      const exists = prev.serviceTypes.includes(type);
      return {
        ...prev,
        serviceTypes: exists ? prev.serviceTypes.filter((t) => t !== type) : [...prev.serviceTypes, type],
      };
    });
  };

  return (
    <div className="card">
      <h3>Transition Rules</h3>
      <div className="form-grid" style={{ marginTop: '1rem' }}>
        <label>
          From Status
          <select value={form.fromStatusId} onChange={(e) => setForm((prev) => ({ ...prev, fromStatusId: e.target.value }))}>
            {statuses?.map((status) => (
              <option key={status.id} value={status.id}>
                {status.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          To Status
          <select value={form.toStatusId} onChange={(e) => setForm((prev) => ({ ...prev, toStatusId: e.target.value }))}>
            {statuses?.map((status) => (
              <option key={status.id} value={status.id}>
                {status.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sort Order
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))}
          />
        </label>
        <label>
          Validation Message
          <input value={form.validationMsg} onChange={(e) => setForm((prev) => ({ ...prev, validationMsg: e.target.value }))} />
        </label>
        <label>
          Permission Tags (comma separated)
          <input
            value={form.permissionTags}
            onChange={(e) => setForm((prev) => ({ ...prev, permissionTags: e.target.value }))}
          />
        </label>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <small style={{ display: 'block', marginBottom: '0.5rem', color: '#475569', textTransform: 'uppercase' }}>
          Service Types
        </small>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {SERVICE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => toggleService(type)}
              style={{
                padding: '0.35rem 0.85rem',
                borderRadius: '999px',
                border: form.serviceTypes.includes(type) ? 'none' : '1px solid #94a3b8',
                background: form.serviceTypes.includes(type) ? '#0ea5e9' : 'transparent',
                color: form.serviceTypes.includes(type) ? 'white' : '#0f172a',
                cursor: 'pointer',
              }}
            >
              {SERVICE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>
      <button className="primary-btn" disabled={disabled} onClick={() => createMutation.mutate()}>
        {createMutation.isPending ? 'Saving...' : 'Save Transition'}
      </button>

      <hr style={{ margin: '2rem 0' }} />
      <table className="table">
        <thead>
          <tr>
            <th>From</th>
            <th>To</th>
            <th>Services</th>
            <th>Permissions</th>
            <th>Validation</th>
          </tr>
        </thead>
        <tbody>
          {transitions?.map((transition) => (
            <tr key={transition.id}>
              <td>{transition.fromStatus?.name ?? transition.fromStatusId}</td>
              <td>{transition.toStatus?.name ?? transition.toStatusId}</td>
              <td>
                {transition.serviceTypes.map((type) => (
                  <span key={type} className="badge" style={{ marginRight: '0.25rem' }}>
                    {SERVICE_LABELS[type]}
                  </span>
                ))}
              </td>
              <td>{transition.permissionTags?.join(', ') ?? '—'}</td>
              <td>{transition.validationMsg ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransitionAdmin;


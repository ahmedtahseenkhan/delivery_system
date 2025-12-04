import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { archiveStatus, createStatus, fetchStatuses } from '../api';
import { SERVICE_LABELS, SERVICE_TYPES } from '../constants';
import { ServiceType } from '../types';

const defaultForm = {
  code: '',
  name: '',
  description: '',
  sortOrder: 0,
  serviceTypes: ['NORMAL'] as ServiceType[],
};

const StatusAdmin = () => {
  const [selectedService, setSelectedService] = useState<ServiceType>('NORMAL');
  const [form, setForm] = useState(defaultForm);
  const queryClient = useQueryClient();

  const { data: statuses, isLoading } = useQuery({
    queryKey: ['statuses', selectedService],
    queryFn: () => fetchStatuses(selectedService),
  });

  const createMutation = useMutation({
    mutationFn: () => createStatus(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['statuses'] });
      setForm(defaultForm);
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => archiveStatus(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['statuses'] }),
  });

  const disabled = useMemo(() => {
    return !form.code || !form.name || !form.serviceTypes.length || createMutation.isPending;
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
      <h3>Status Configuration</h3>
      <div className="form-grid" style={{ marginTop: '1rem' }}>
        <label>
          Code
          <input value={form.code} onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))} />
        </label>
        <label>
          Name
          <input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
        </label>
        <label>
          Sort Order
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))}
          />
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          Description
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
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
        {createMutation.isPending ? 'Saving...' : 'Save Status'}
      </button>

      <hr style={{ margin: '2rem 0' }} />
      <div className="form-grid" style={{ marginBottom: '1rem' }}>
        <label>
          Filter by Service
          <select value={selectedService} onChange={(e) => setSelectedService(e.target.value as ServiceType)}>
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {SERVICE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {isLoading && <p>Loading statuses...</p>}
      <table className="table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Sort</th>
            <th>Services</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {statuses?.map((status) => (
            <tr key={status.id}>
              <td>{status.code}</td>
              <td>{status.name}</td>
              <td>{status.sortOrder}</td>
              <td>
                {status.serviceTypes.map((type) => (
                  <span key={type} className="badge" style={{ marginRight: '0.25rem' }}>
                    {SERVICE_LABELS[type]}
                  </span>
                ))}
              </td>
              <td>
                <button
                  type="button"
                  style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}
                  onClick={() => archiveMutation.mutate(status.id)}
                >
                  Archive
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StatusAdmin;


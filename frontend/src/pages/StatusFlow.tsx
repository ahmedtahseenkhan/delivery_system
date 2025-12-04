import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchFlow } from '../api';
import { SERVICE_LABELS, SERVICE_TYPES } from '../constants';
import { ServiceType } from '../types';

const StatusFlow = () => {
  const [serviceType, setServiceType] = useState<ServiceType>('NORMAL');
  const { data, isFetching } = useQuery({
    queryKey: ['flow', serviceType],
    queryFn: () => fetchFlow(serviceType),
  });

  return (
    <div className="card">
      <div className="form-grid" style={{ marginBottom: '1rem' }}>
        <label>
          Service Type
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value as ServiceType)}>
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {SERVICE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {isFetching && <p>Loading flow...</p>}
      <div className="flow-graph">
        {data?.map((status) => (
          <div key={status.id} className="flow-node">
            <h4>{status.name}</h4>
            <p style={{ margin: 0, fontSize: '0.8rem', textTransform: 'uppercase', color: '#94a3b8' }}>
              {status.code}
            </p>
            <div style={{ marginTop: '0.5rem' }}>
              <small style={{ color: '#475569' }}>Next:</small>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.25rem' }}>
                {status.outgoingTransitions.map((transition) => (
                  <span key={transition.id} className="badge">
                    {transition.toStatus?.name ?? transition.toStatusId}
                  </span>
                ))}
                {status.outgoingTransitions.length === 0 && <span className="badge">End of flow</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatusFlow;


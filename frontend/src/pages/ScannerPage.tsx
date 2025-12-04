import { FormEvent, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { scanOrder, scannerTransition } from '../api';
import { SERVICE_LABELS, SERVICE_TYPES } from '../constants';
import { useScannerStore } from '../store/useScannerStore';

const ScannerPage = () => {
  const [barcode, setBarcode] = useState('');
  const { serviceType, setServiceType, setScanResult, order, evaluations, reset } = useScannerStore();

  const scanMutation = useMutation({
    mutationFn: () => scanOrder(barcode, serviceType),
    onSuccess: ({ order: found, transitions }) => {
      setScanResult(found, transitions);
    },
  });

  const transitionMutation = useMutation({
    mutationFn: (transitionId: string) =>
      scannerTransition({ orderId: order!.id, transitionId }, serviceType),
    onSuccess: () => {
      reset();
      setBarcode('');
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!barcode) return;
    scanMutation.mutate();
  };

  return (
    <div className="card">
      <h3>Scanner Console</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
        <label style={{ flex: 1, minWidth: '240px' }}>
          Barcode / Reference
          <input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Scan barcode" />
        </label>
        <label>
          Service
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value as any)}>
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {SERVICE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
        <button className="primary-btn" style={{ alignSelf: 'flex-end' }} disabled={!barcode || scanMutation.isPending}>
          {scanMutation.isPending ? 'Scanning...' : 'Scan'}
        </button>
      </form>

      {order && (
        <div style={{ marginTop: '2rem' }}>
          <h4>Order Overview</h4>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div>
              <small>Reference</small>
              <p>{order.reference}</p>
            </div>
            <div>
              <small>Status</small>
              <p>{order.status?.name}</p>
            </div>
            <div>
              <small>Branch</small>
              <p>{order.branchId}</p>
            </div>
            <div>
              <small>COD</small>
              <p>{order.codAmount ?? '0.00'}</p>
            </div>
          </div>

          <h4 style={{ marginTop: '1.5rem' }}>Next Possible Statuses</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {evaluations.map((evaluation) => (
              <div
                key={evaluation.transition.id}
                style={{
                  border: `1px solid ${evaluation.allowed ? '#22c55e' : '#f87171'}`,
                  padding: '1rem',
                  borderRadius: '12px',
                }}
              >
                <h4 style={{ margin: 0 }}>{evaluation.nextStatus.name}</h4>
                <p style={{ margin: '0.25rem 0', color: '#64748b' }}>{evaluation.nextStatus.code}</p>
                <p style={{ fontSize: '0.85rem', color: evaluation.allowed ? '#16a34a' : '#ef4444' }}>
                  {evaluation.allowed ? 'Ready to transition' : 'Validation required'}
                </p>
                {!evaluation.allowed && (
                  <ul style={{ color: '#ef4444', paddingLeft: '1.25rem' }}>
                    {evaluation.blockingRules.map((rule, index) => (
                      <li key={index}>{rule}</li>
                    ))}
                  </ul>
                )}
                <button
                  className="primary-btn"
                  style={{ width: '100%', marginTop: '0.5rem' }}
                  disabled={!evaluation.allowed || transitionMutation.isPending}
                  onClick={() => transitionMutation.mutate(evaluation.transition.id)}
                  type="button"
                >
                  {transitionMutation.isPending ? 'Updating...' : 'Apply Status'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScannerPage;


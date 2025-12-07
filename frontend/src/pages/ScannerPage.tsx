import { FormEvent, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { scanOrder, scannerTransition } from '../api';
import { SERVICE_LABELS, SERVICE_TYPES } from '../constants';
import { useScannerStore } from '../store/useScannerStore';
import InputCollectionModal from '../components/InputCollectionModal/InputCollectionModal';
import { TransitionWithInputs } from '../types/inputFields';

const ScannerPage = () => {
  const [barcode, setBarcode] = useState('');
  const { serviceType, setServiceType, setScanResult, order, evaluations, reset } = useScannerStore();
  const [availableTransitions, setAvailableTransitions] = useState<TransitionWithInputs[]>([]);
  const [selectedTransition, setSelectedTransition] = useState<TransitionWithInputs | null>(null);
  const [showInputModal, setShowInputModal] = useState(false);

  const scanMutation = useMutation({
    mutationFn: () => scanOrder(barcode, serviceType),
    onSuccess: ({ order: found, availableTransitions: transitions }) => {
      // Store available transitions with input fields
      setAvailableTransitions(transitions || []);

      // Convert to format expected by store (for backward compatibility)
      const evaluationFormat = (transitions || []).map((t: TransitionWithInputs) => ({
        transition: { id: t.code, toStatusId: t.code },
        nextStatus: { code: t.code, name: t.name },
        allowed: true,
        blockingRules: [],
      }));

      setScanResult(found, evaluationFormat);
    },
  });

  const transitionMutation = useMutation({
    mutationFn: ({ toStatusCode, inputs }: { toStatusCode: string; inputs?: Record<string, any> }) =>
      scannerTransition(
        {
          orderId: order!.id,
          toStatusCode,
          notes: inputs ? JSON.stringify(inputs) : 'Scanner transition',
          inputs,
        },
        serviceType
      ),
    onSuccess: () => {
      reset();
      setBarcode('');
      setAvailableTransitions([]);
      setSelectedTransition(null);
      setShowInputModal(false);
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!barcode) return;
    scanMutation.mutate();
  };

  const handleTransitionClick = (transition: TransitionWithInputs) => {
    // Check if this transition requires inputs
    if (transition.inputFields && transition.inputFields.length > 0) {
      setSelectedTransition(transition);
      setShowInputModal(true);
    } else {
      // Execute transition directly
      transitionMutation.mutate({ toStatusCode: transition.code });
    }
  };

  const handleInputSubmit = (inputs: Record<string, any>) => {
    if (selectedTransition) {
      transitionMutation.mutate({
        toStatusCode: selectedTransition.code,
        inputs,
      });
    }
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

      {scanMutation.isError && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#fee', borderRadius: '8px', color: '#c00' }}>
          {(scanMutation.error as any)?.response?.data?.message || 'Failed to scan order'}
        </div>
      )}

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

          <h4 style={{ marginTop: '1.5rem' }}>Available Transitions</h4>
          {availableTransitions.length === 0 ? (
            <p style={{ color: '#64748b' }}>No transitions available for your role</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
              {availableTransitions.map((transition) => (
                <div
                  key={transition.code}
                  style={{
                    border: '1px solid #22c55e',
                    padding: '1rem',
                    borderRadius: '12px',
                  }}
                >
                  <h4 style={{ margin: 0 }}>{transition.name}</h4>
                  <p style={{ margin: '0.25rem 0', color: '#64748b' }}>{transition.code}</p>
                  {transition.inputFields && transition.inputFields.length > 0 && (
                    <p style={{ fontSize: '0.85rem', color: '#667eea', margin: '0.5rem 0' }}>
                      📝 Requires {transition.inputFields.length} input{transition.inputFields.length > 1 ? 's' : ''}
                    </p>
                  )}
                  <button
                    className="primary-btn"
                    style={{ width: '100%', marginTop: '0.5rem' }}
                    disabled={transitionMutation.isPending}
                    onClick={() => handleTransitionClick(transition)}
                    type="button"
                  >
                    {transitionMutation.isPending ? 'Updating...' :
                      transition.inputFields && transition.inputFields.length > 0 ? 'Configure & Apply' : 'Apply Status'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {selectedTransition && (
        <InputCollectionModal
          isOpen={showInputModal}
          onClose={() => {
            setShowInputModal(false);
            setSelectedTransition(null);
          }}
          onSubmit={handleInputSubmit}
          fields={selectedTransition.inputFields || []}
          title={`Apply Status: ${selectedTransition.name}`}
          isSubmitting={transitionMutation.isPending}
        />
      )}
    </div>
  );
};

export default ScannerPage;


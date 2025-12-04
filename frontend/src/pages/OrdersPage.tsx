import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createOrder, fetchOrderDetail, fetchOrders } from '../api';
import { OrderInput, ServiceType } from '../types';
import { SERVICE_LABELS, SERVICE_TYPES } from '../constants';

type OrderFormState = Omit<OrderInput, 'codAmount'> & { codAmount?: string };

const defaultForm: OrderFormState = {
  reference: '',
  serviceType: 'NORMAL',
  branchId: '',
  customerName: '',
  customerPhone: '',
  destination: '',
  codAmount: '',
};

const OrdersPage = () => {
  const [form, setForm] = useState<OrderFormState>(defaultForm);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterServiceType, setFilterServiceType] = useState<ServiceType | 'ALL'>('ALL');
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders', filterServiceType],
    queryFn: () => fetchOrders(filterServiceType === 'ALL' ? undefined : filterServiceType),
  });

  useEffect(() => {
    if (!selectedId && orders && orders.length > 0) {
      setSelectedId(orders[0].id);
    }
  }, [orders, selectedId]);

  const { data: selectedOrder, isLoading: detailLoading } = useQuery({
    queryKey: ['order', selectedId],
    queryFn: () => fetchOrderDetail(selectedId!),
    enabled: Boolean(selectedId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createOrder({
        reference: form.reference,
        serviceType: form.serviceType,
        branchId: form.branchId,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        destination: form.destination,
        codAmount: form.codAmount ? Number(form.codAmount) : undefined,
      }),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setForm(defaultForm);
      setSelectedId(order.id);
    },
  });

  const disabled = useMemo(() => {
    return (
      !form.reference ||
      !form.branchId ||
      !form.serviceType ||
      createMutation.isPending
    );
  }, [form, createMutation.isPending]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (disabled) return;
    createMutation.mutate();
  };

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    return orders;
  }, [orders]);

  return (
    <>
      <div className="card">
        <h3>Create Order</h3>
        <form onSubmit={handleSubmit} className="form-grid" style={{ marginTop: '1rem' }}>
          <label>
            Reference
            <input
              value={form.reference}
              onChange={(e) => setForm((prev) => ({ ...prev, reference: e.target.value }))}
              placeholder="ORD-12345"
            />
          </label>
          <label>
            Branch
            <input
              value={form.branchId}
              onChange={(e) => setForm((prev) => ({ ...prev, branchId: e.target.value }))}
              placeholder="DXB-HQ"
            />
          </label>
          <label>
            Service Type
            <select
              value={form.serviceType}
              onChange={(e) => setForm((prev) => ({ ...prev, serviceType: e.target.value as ServiceType }))}
            >
              {SERVICE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {SERVICE_LABELS[type]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Customer Name
            <input
              value={form.customerName}
              onChange={(e) => setForm((prev) => ({ ...prev, customerName: e.target.value }))}
              placeholder="John Doe"
            />
          </label>
          <label>
            Customer Phone
            <input
              value={form.customerPhone}
              onChange={(e) => setForm((prev) => ({ ...prev, customerPhone: e.target.value }))}
              placeholder="+971..."
            />
          </label>
          <label>
            Destination
            <input
              value={form.destination}
              onChange={(e) => setForm((prev) => ({ ...prev, destination: e.target.value }))}
              placeholder="Dubai Outlet"
            />
          </label>
          <label>
            COD Amount
            <input
              type="number"
              value={form.codAmount}
              onChange={(e) => setForm((prev) => ({ ...prev, codAmount: e.target.value }))}
              placeholder="0.00"
            />
          </label>
          <div style={{ gridColumn: '1 / -1' }}>
            <button className="primary-btn" type="submit" disabled={disabled}>
              {createMutation.isPending ? 'Creating...' : 'Create Order'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Orders</h3>
          <label style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem', color: '#475569' }}>
            Filter by Service
            <select
              value={filterServiceType}
              onChange={(e) => {
                setFilterServiceType(e.target.value as ServiceType | 'ALL');
                setSelectedId(null);
              }}
            >
              <option value="ALL">All</option>
              {SERVICE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {SERVICE_LABELS[type]}
                </option>
              ))}
            </select>
          </label>
        </div>
        {isLoading ? (
          <p>Loading orders...</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Status</th>
                <th>Service</th>
                <th>Branch</th>
                <th>COD</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const isActive = order.id === selectedId;
                return (
                  <tr
                    key={order.id}
                    style={{
                      background: isActive ? '#e0f2fe' : undefined,
                      cursor: 'pointer',
                    }}
                    onClick={() => setSelectedId(order.id)}
                  >
                    <td>{order.reference}</td>
                    <td>{order.status?.name ?? order.statusId}</td>
                    <td>{SERVICE_LABELS[order.serviceType]}</td>
                    <td>{order.branchId}</td>
                    <td>{order.codAmount ?? '0.00'}</td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '1rem' }}>
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {selectedOrder && (
        <div className="card">
          <h3>Order Detail</h3>
          {detailLoading ? (
            <p>Loading details...</p>
          ) : (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
                <div>
                  <small>Reference</small>
                  <p>{selectedOrder.reference}</p>
                </div>
                <div>
                  <small>Status</small>
                  <p>{selectedOrder.status?.name}</p>
                </div>
                <div>
                  <small>Service</small>
                  <p>{SERVICE_LABELS[selectedOrder.serviceType]}</p>
                </div>
                <div>
                  <small>Branch</small>
                  <p>{selectedOrder.branchId}</p>
                </div>
                <div>
                  <small>Customer</small>
                  <p>{selectedOrder.customerName ?? '—'}</p>
                </div>
                <div>
                  <small>Phone</small>
                  <p>{selectedOrder.customerPhone ?? '—'}</p>
                </div>
                <div>
                  <small>Destination</small>
                  <p>{selectedOrder.destination ?? '—'}</p>
                </div>
                <div>
                  <small>COD</small>
                  <p>{selectedOrder.codAmount ?? '0.00'}</p>
                </div>
              </div>

              <h4 style={{ marginTop: '1.5rem' }}>Status Log</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {selectedOrder.transitionLogs?.map((log) => (
                  <li
                    key={log.id}
                    style={{
                      borderLeft: '3px solid #0ea5e9',
                      padding: '0.75rem 1rem',
                      marginBottom: '0.5rem',
                      background: '#f8fafc',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{log.toStatus.name}</strong>
                      <span style={{ fontSize: '0.85rem', color: '#475569' }}>
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ margin: '0.25rem 0', color: '#475569' }}>
                      {log.fromStatus?.name ?? '—'} → {log.toStatus.name}
                    </p>
                    {log.message && <p style={{ margin: 0, color: '#64748b' }}>{log.message}</p>}
                  </li>
                ))}
                {(selectedOrder.transitionLogs?.length ?? 0) === 0 && <p>No transitions recorded yet.</p>}
              </ul>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default OrdersPage;


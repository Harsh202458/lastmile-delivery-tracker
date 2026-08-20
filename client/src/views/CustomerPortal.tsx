import React, { useState, useEffect } from 'react';
import {
  Package,
  PlusCircle,
  Clock,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Search,
  Eye,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { OrderCalculator } from '../components/OrderCalculator';
import { TrackingTimeline } from '../components/TrackingTimeline';
import { RescheduleModal } from '../components/RescheduleModal';
import { api } from '../services/api';
import { Order } from '../types';

export const CustomerPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'NEW_ORDER' | 'MY_ORDERS'>('MY_ORDERS');
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [rescheduleOrder, setRescheduleOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleOrderCreated = (newOrder: Order) => {
    fetchOrders();
    setActiveTab('MY_ORDERS');
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'ALL') return true;
    return o.status === statusFilter;
  });

  const totalOrders = orders.length;
  const inTransitCount = orders.filter((o) =>
    ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.status)
  ).length;
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const failedCount = orders.filter((o) => o.status === 'FAILED').length;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Welcome Banner & KPI Stats */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Customer Shipment Hub
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
              Manage shipments, calculate volumetric rates, and track real-time delivery timelines.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setActiveTab('MY_ORDERS')}
              className={`btn ${activeTab === 'MY_ORDERS' ? 'btn-primary' : 'btn-secondary'}`}
            >
              <Package size={16} /> My Shipments ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('NEW_ORDER')}
              className={`btn ${activeTab === 'NEW_ORDER' ? 'btn-primary' : 'btn-secondary'}`}
            >
              <PlusCircle size={16} /> Book Delivery
            </button>
          </div>
        </div>

        {/* Quick KPI Stat Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
            marginTop: '20px',
          }}
        >
          <div className="glass-panel" style={{ padding: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>
              <span>Total Orders</span>
              <Package size={18} color="#818cf8" />
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, marginTop: '8px' }}>{totalOrders}</div>
          </div>

          <div className="glass-panel" style={{ padding: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>
              <span>In Transit</span>
              <Clock size={18} color="#f59e0b" />
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, marginTop: '8px', color: '#f59e0b' }}>
              {inTransitCount}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>
              <span>Delivered</span>
              <CheckCircle size={18} color="#10b981" />
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, marginTop: '8px', color: '#10b981' }}>
              {deliveredCount}
            </div>
          </div>

          <div
            className="glass-panel"
            style={{
              padding: '18px',
              border: failedCount > 0 ? '1px solid rgba(239, 68, 68, 0.4)' : undefined,
              background: failedCount > 0 ? 'rgba(239, 68, 68, 0.08)' : undefined,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>
              <span>Action Required</span>
              <AlertTriangle size={18} color="#ef4444" />
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, marginTop: '8px', color: failedCount > 0 ? '#ef4444' : '#f8fafc' }}>
              {failedCount} {failedCount > 0 ? 'Failed' : 'None'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'NEW_ORDER' ? (
        <div>
          <OrderCalculator onOrderCreated={handleOrderCreated} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Filter Bar */}
          <div
            className="glass-panel"
            style={{
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#94a3b8' }}>Filter Status:</span>
              {['ALL', 'CREATED', 'ASSIGNED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RESCHEDULED'].map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className="btn btn-sm"
                    style={{
                      background: statusFilter === status ? '#4f46e5' : 'rgba(30, 41, 59, 0.6)',
                      color: statusFilter === status ? '#ffffff' : '#94a3b8',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    {status.replace(/_/g, ' ')}
                  </button>
                )
              )}
            </div>

            <button onClick={fetchOrders} className="btn btn-secondary btn-sm">
              Refresh
            </button>
          </div>

          {/* Shipments List */}
          {isLoading ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              Loading shipments...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="glass-panel" style={{ padding: '48px', textAlign: 'center' }}>
              <Package size={48} color="#64748b" style={{ margin: '0 auto 12px auto' }} />
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>No shipments found</h3>
              <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
                No orders match your filter. Create a new delivery order to get started.
              </p>
              <button
                onClick={() => setActiveTab('NEW_ORDER')}
                className="btn btn-primary"
                style={{ marginTop: '16px' }}
              >
                <PlusCircle size={16} /> Create Delivery Order
              </button>
            </div>
          ) : (
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order Ref</th>
                    <th>Route / Zones</th>
                    <th>Weight</th>
                    <th>Category</th>
                    <th>Payment</th>
                    <th>Total Price</th>
                    <th>Status</th>
                    <th>Assigned Agent</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <div style={{ fontWeight: 800, color: '#818cf8' }}>{order.orderNumber}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>
                          {order.pickupZone?.name} ➔ {order.dropZone?.name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {order.pickupPinCode} ➔ {order.dropPinCode}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 700 }}>{order.billableWeightKg} kg</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          Vol: {order.volumetricWeightKg} kg / Act: {order.actualWeightKg} kg
                        </div>
                      </td>

                      <td>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#a5b4fc' }}>
                          {order.orderType}
                        </span>
                      </td>

                      <td>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: order.paymentType === 'COD' ? '#f59e0b' : '#10b981' }}>
                          {order.paymentType}
                        </span>
                      </td>

                      <td>
                        <div style={{ fontWeight: 800, color: '#10b981', fontSize: '14px' }}>
                          ₹{order.totalCharge}
                        </div>
                      </td>

                      <td>
                        <span className={`badge badge-${order.status.toLowerCase().replace(/_/g, '-')}`}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td>
                        {order.assignedAgent ? (
                          <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
                            🛵 {order.assignedAgent.user.name}
                          </div>
                        ) : (
                          <span style={{ fontSize: '11px', color: '#64748b' }}>Unassigned</span>
                        )}
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="btn btn-secondary btn-sm"
                            title="View Tracking Timeline"
                          >
                            <Eye size={14} /> Track
                          </button>

                          {order.status === 'FAILED' && (
                            <button
                              onClick={() => setRescheduleOrder(order)}
                              className="btn btn-danger btn-sm"
                              title="Reschedule Failed Delivery"
                            >
                              <RotateCcw size={14} /> Reschedule
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Shipment Details & Timeline Modal */}
      {selectedOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '850px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '28px',
              background: 'rgba(15, 23, 42, 0.95)',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setSelectedOrder(null)}
              className="btn btn-secondary btn-sm"
              style={{ position: 'absolute', top: '20px', right: '20px' }}
            >
              Close ✕
            </button>

            <TrackingTimeline
              currentStatus={selectedOrder.status}
              timeline={selectedOrder.trackingHistory || []}
              orderNumber={selectedOrder.orderNumber}
              failureReason={selectedOrder.failureReason}
              scheduledDate={selectedOrder.scheduledDate}
            />

            {selectedOrder.status === 'FAILED' && (
              <div style={{ marginTop: '20px', textAlign: 'center' }}>
                <button
                  onClick={() => {
                    setRescheduleOrder(selectedOrder);
                    setSelectedOrder(null);
                  }}
                  className="btn btn-primary"
                >
                  <RotateCcw size={16} /> Reschedule This Delivery Now
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleOrder && (
        <RescheduleModal
          order={rescheduleOrder}
          isOpen={true}
          onClose={() => setRescheduleOrder(null)}
          onRescheduled={() => {
            fetchOrders();
          }}
        />
      )}
    </div>
  );
};

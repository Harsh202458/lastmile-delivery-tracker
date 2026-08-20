import React, { useState, useEffect } from 'react';
import {
  Truck,
  Package,
  MapPin,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldAlert,
  Phone,
} from 'lucide-react';
import { api } from '../services/api';
import { Order, User } from '../types';

interface AgentPortalProps {
  currentUser: User | null;
}

export const AgentPortal: React.FC<AgentPortalProps> = ({ currentUser }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [availability, setAvailability] = useState<'AVAILABLE' | 'BUSY' | 'OFFLINE'>(
    currentUser?.deliveryAgent?.availability || 'AVAILABLE'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Failed modal state
  const [failureModalOrder, setFailureModalOrder] = useState<Order | null>(null);
  const [failureReason, setFailureReason] = useState('Customer door locked / unreachable');

  const fetchAgentOrders = async () => {
    setIsLoading(true);
    try {
      const data = await api.getMyAgentOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to load agent orders', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentOrders();
  }, []);

  const handleToggleAvailability = async (newStatus: 'AVAILABLE' | 'BUSY' | 'OFFLINE') => {
    if (!currentUser?.deliveryAgent?.id) return;
    try {
      await api.updateAgentAvailability(currentUser.deliveryAgent.id, newStatus);
      setAvailability(newStatus);
    } catch (err: any) {
      alert('Failed to update availability: ' + err.message);
    }
  };

  const handleUpdateStatus = async (
    orderId: string,
    status: string,
    extraData: { failureReason?: string; note?: string } = {}
  ) => {
    setUpdatingId(orderId);
    try {
      await api.updateOrderStatus(orderId, {
        status,
        ...extraData,
      });
      await fetchAgentOrders();
      if (status === 'DELIVERED' || status === 'FAILED') {
        setAvailability('AVAILABLE');
      }
    } catch (err: any) {
      alert('Status update failed: ' + err.message);
    } finally {
      setUpdatingId(null);
      setFailureModalOrder(null);
    }
  };

  const activeOrders = orders.filter((o) =>
    ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.status)
  );
  const completedOrders = orders.filter((o) => ['DELIVERED', 'FAILED'].includes(o.status));

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Agent Status & Control Header */}
      <div
        className="glass-panel"
        style={{
          padding: '24px',
          marginBottom: '28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Truck size={28} color="#ffffff" />
          </div>

          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 800 }}>
              {currentUser ? currentUser.name : 'Delivery Partner Console'}
            </h2>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>
              Zone: <strong style={{ color: '#818cf8' }}>{currentUser?.deliveryAgent?.zoneName || 'North'}</strong> •
              Vehicle: <strong style={{ color: '#cbd5e1' }}>{currentUser?.deliveryAgent?.vehicleNumber || 'DL 01 AB 1234'}</strong>
            </div>
          </div>
        </div>

        {/* Availability Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#94a3b8' }}>Duty Status:</span>
          <div
            style={{
              display: 'flex',
              background: 'rgba(30, 41, 59, 0.9)',
              padding: '4px',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              gap: '4px',
            }}
          >
            <button
              onClick={() => handleToggleAvailability('AVAILABLE')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: availability === 'AVAILABLE' ? '#10b981' : 'transparent',
                color: availability === 'AVAILABLE' ? '#ffffff' : '#94a3b8',
              }}
            >
              🟢 AVAILABLE
            </button>

            <button
              onClick={() => handleToggleAvailability('BUSY')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: availability === 'BUSY' ? '#f59e0b' : 'transparent',
                color: availability === 'BUSY' ? '#ffffff' : '#94a3b8',
              }}
            >
              🟡 ON RUN (BUSY)
            </button>

            <button
              onClick={() => handleToggleAvailability('OFFLINE')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: availability === 'OFFLINE' ? '#64748b' : 'transparent',
                color: availability === 'OFFLINE' ? '#ffffff' : '#94a3b8',
              }}
            >
              ⚪ OFFLINE
            </button>
          </div>
        </div>
      </div>

      {/* Active Delivery Tasks */}
      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Package size={20} color="#818cf8" /> Active Deliveries Queue ({activeOrders.length})
        </h3>

        {activeOrders.length === 0 ? (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
            <CheckCircle size={40} color="#10b981" style={{ margin: '0 auto 10px auto' }} />
            <h4 style={{ fontSize: '16px', fontWeight: 700 }}>All Deliveries Completed</h4>
            <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
              Your queue is clear. New nearby orders will auto-assign when available.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeOrders.map((order) => {
              const isBusy = updatingId === order.id;

              return (
                <div
                  key={order.id}
                  className="glass-panel"
                  style={{
                    padding: '24px',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    background: 'rgba(15, 23, 42, 0.9)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '18px', fontWeight: 800, color: '#818cf8' }}>
                          {order.orderNumber}
                        </span>
                        <span className={`badge badge-${order.status.toLowerCase().replace(/_/g, '-')}`}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: order.paymentType === 'COD' ? '#f59e0b' : '#10b981' }}>
                          {order.paymentType === 'COD' ? `💵 COD ₹${order.totalCharge}` : '💳 PREPAID'}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                        Customer: <strong style={{ color: '#f8fafc' }}>{order.customer?.name}</strong> • Phone: {order.customer?.phone || 'N/A'}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>Billable Weight</span>
                      <div style={{ fontSize: '16px', fontWeight: 800 }}>{order.billableWeightKg} kg</div>
                    </div>
                  </div>

                  {/* Route Visualizer */}
                  <div
                    style={{
                      background: 'rgba(30, 41, 59, 0.6)',
                      borderRadius: '12px',
                      padding: '14px 18px',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '16px',
                      marginBottom: '20px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '11px', color: '#818cf8', fontWeight: 700, textTransform: 'uppercase' }}>
                        📍 1. Pickup Origin
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>
                        {order.pickupAddress}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                        Pin: {order.pickupPinCode} ({order.pickupZone?.name})
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 700, textTransform: 'uppercase' }}>
                        🏁 2. Delivery Destination
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>
                        {order.dropAddress}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                        Pin: {order.dropPinCode} ({order.dropZone?.name})
                      </div>
                    </div>
                  </div>

                  {/* Progressive Action Transition Buttons */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                    {order.status === 'ASSIGNED' && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, 'PICKED_UP')}
                        disabled={isBusy}
                        className="btn btn-primary"
                      >
                        <CheckCircle size={16} /> Mark as Picked Up
                      </button>
                    )}

                    {order.status === 'PICKED_UP' && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, 'IN_TRANSIT')}
                        disabled={isBusy}
                        className="btn btn-primary"
                      >
                        <Truck size={16} /> Start Transit (In Transit)
                      </button>
                    )}

                    {order.status === 'IN_TRANSIT' && (
                      <button
                        onClick={() => handleUpdateStatus(order.id, 'OUT_FOR_DELIVERY')}
                        disabled={isBusy}
                        className="btn btn-primary"
                      >
                        <MapPin size={16} /> Out for Delivery
                      </button>
                    )}

                    {order.status === 'OUT_FOR_DELIVERY' && (
                      <>
                        <button
                          onClick={() => setFailureModalOrder(order)}
                          disabled={isBusy}
                          className="btn btn-danger"
                        >
                          <AlertTriangle size={16} /> Delivery Failed...
                        </button>

                        <button
                          onClick={() =>
                            handleUpdateStatus(order.id, 'DELIVERED', {
                              note: `Delivered by agent. ${order.paymentType === 'COD' ? `COD amount ₹${order.totalCharge} collected.` : 'Prepaid package signed.'}`,
                            })
                          }
                          disabled={isBusy}
                          className="btn btn-success"
                        >
                          <CheckCircle size={16} /> Confirm Delivered & Complete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Failure Reason Modal */}
      {failureModalOrder && (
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
              maxWidth: '480px',
              padding: '28px',
              background: 'rgba(15, 23, 42, 0.95)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShieldAlert size={22} color="#ef4444" />
              </div>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Record Delivery Failure</h3>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Order Ref: <strong style={{ color: '#fca5a5' }}>{failureModalOrder.orderNumber}</strong>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Select Failure Reason</label>
              <select
                className="form-select"
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
              >
                <option value="Customer door locked / phone unreachable">
                  Customer door locked / phone unreachable
                </option>
                <option value="Customer refused delivery / requested postponement">
                  Customer refused delivery / requested postponement
                </option>
                <option value="Incorrect address / unserviceable landmark">
                  Incorrect address / unserviceable landmark
                </option>
                <option value="Customer not ready with COD cash payment">
                  Customer not ready with COD cash payment
                </option>
                <option value="Restricted access zone / security denial">
                  Restricted access zone / security denial
                </option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={() => setFailureModalOrder(null)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleUpdateStatus(failureModalOrder.id, 'FAILED', {
                    failureReason,
                    note: `Delivery attempt failed: ${failureReason}`,
                  })
                }
                className="btn btn-danger"
                style={{ flex: 1.5 }}
              >
                Submit Failure Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

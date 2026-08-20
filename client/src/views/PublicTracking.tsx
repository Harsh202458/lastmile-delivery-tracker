import React, { useState, useEffect } from 'react';
import { Search, Package, MapPin, Truck, CheckCircle, Clock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import { TrackingTimeline } from '../components/TrackingTimeline';

interface PublicTrackingProps {
  initialOrderNumber?: string;
}

export const PublicTracking: React.FC<PublicTrackingProps> = ({ initialOrderNumber }) => {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber || 'ORD-2026-0001');
  const [trackingData, setTrackingData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchTracking = async (numToSearch: string) => {
    if (!numToSearch.trim()) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.trackOrder(numToSearch.trim().toUpperCase());
      setTrackingData(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Tracking reference not found');
      setTrackingData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber) {
      setOrderNumber(initialOrderNumber);
      fetchTracking(initialOrderNumber);
    } else {
      fetchTracking('ORD-2026-0001');
    }
  }, [initialOrderNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderNumber);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Search Bar Header */}
      <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.5px' }}>
          Live Last-Mile Shipment Tracker
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '6px', maxWidth: '600px', margin: '6px auto 20px auto' }}>
          Enter your shipment reference number to check the live status, driver dispatch, and immutable audit timeline.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            maxWidth: '540px',
            margin: '0 auto',
            gap: '10px',
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(30, 41, 59, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              padding: '4px 16px',
            }}
          >
            <Search size={18} color="#818cf8" />
            <input
              type="text"
              placeholder="e.g. ORD-2026-0001, ORD-2026-0002..."
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#ffffff',
                fontSize: '15px',
                padding: '10px 12px',
                width: '100%',
                fontWeight: 600,
                fontFamily: 'inherit',
              }}
            />
          </div>

          <button type="submit" disabled={isLoading} className="btn btn-primary" style={{ padding: '0 24px' }}>
            {isLoading ? 'Tracking...' : 'Track Package'}
          </button>
        </form>

        {/* Demo Reference Presets */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', color: '#64748b' }}>Quick Test Presets:</span>
          {['ORD-2026-0001', 'ORD-2026-0002', 'ORD-2026-0003'].map((demoRef) => (
            <button
              key={demoRef}
              type="button"
              onClick={() => {
                setOrderNumber(demoRef);
                fetchTracking(demoRef);
              }}
              style={{
                background: 'rgba(99, 102, 241, 0.12)',
                color: '#a5b4fc',
                border: '1px solid rgba(99, 102, 241, 0.25)',
                padding: '3px 10px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {demoRef}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div
          className="glass-panel"
          style={{
            padding: '20px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#fca5a5',
            textAlign: 'center',
          }}
        >
          <AlertTriangle size={24} style={{ margin: '0 auto 8px auto' }} />
          <strong>{errorMsg}</strong>
        </div>
      )}

      {/* Tracking Results */}
      {trackingData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Overview Banner Card */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Shipment Route</span>
                <div style={{ fontSize: '15px', fontWeight: 700, marginTop: '2px' }}>
                  {trackingData.pickupCity} ➔ {trackingData.dropCity}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Order Type & Payment</span>
                <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '2px' }}>
                  {trackingData.orderType} •{' '}
                  <span style={{ color: trackingData.paymentType === 'COD' ? '#f59e0b' : '#10b981' }}>
                    {trackingData.paymentType}
                  </span>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Billable Weight</span>
                <div style={{ fontSize: '15px', fontWeight: 700, marginTop: '2px' }}>
                  {trackingData.billableWeightKg} kg
                </div>
              </div>

              <div>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Assigned Driver</span>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#67e8f9', marginTop: '2px' }}>
                  {trackingData.assignedAgent
                    ? `🛵 ${trackingData.assignedAgent.name} (${trackingData.assignedAgent.vehicleNumber || 'Vehicle'})`
                    : 'Dispatch Pending'}
                </div>
              </div>
            </div>
          </div>

          {/* Timeline & Audit Visualizer */}
          <TrackingTimeline
            currentStatus={trackingData.status}
            timeline={trackingData.timeline}
            orderNumber={trackingData.orderNumber}
            failureReason={trackingData.failureReason}
            scheduledDate={trackingData.scheduledDate}
          />
        </div>
      )}
    </div>
  );
};

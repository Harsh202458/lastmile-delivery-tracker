import React from 'react';
import {
  CheckCircle,
  Clock,
  Truck,
  Package,
  AlertTriangle,
  UserCheck,
  MapPin,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { OrderStatus, TrackingHistoryItem } from '../types';

interface TrackingTimelineProps {
  currentStatus: OrderStatus;
  timeline: TrackingHistoryItem[];
  orderNumber: string;
  failureReason?: string | null;
  scheduledDate?: string | null;
}

const STATUS_STEPS: { status: OrderStatus; label: string; icon: any }[] = [
  { status: 'CREATED', label: 'Order Placed', icon: Package },
  { status: 'ASSIGNED', label: 'Agent Assigned', icon: UserCheck },
  { status: 'PICKED_UP', label: 'Picked Up', icon: CheckCircle },
  { status: 'IN_TRANSIT', label: 'In Transit', icon: Truck },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: MapPin },
  { status: 'DELIVERED', label: 'Delivered', icon: ShieldCheck },
];

export const TrackingTimeline: React.FC<TrackingTimelineProps> = ({
  currentStatus,
  timeline,
  orderNumber,
  failureReason,
  scheduledDate,
}) => {
  const isFailed = currentStatus === 'FAILED';
  const isRescheduled = currentStatus === 'RESCHEDULED';

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'CREATED':
        return 0;
      case 'ASSIGNED':
        return 1;
      case 'PICKED_UP':
        return 2;
      case 'IN_TRANSIT':
        return 3;
      case 'OUT_FOR_DELIVERY':
      case 'FAILED':
      case 'RESCHEDULED':
        return 4;
      case 'DELIVERED':
        return 5;
      default:
        return 0;
    }
  };

  const currentStepIdx = getStepIndex(currentStatus);

  const getActorBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return { bg: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', label: 'Admin Override' };
      case 'AGENT':
        return { bg: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc', label: 'Delivery Partner' };
      case 'CUSTOMER':
        return { bg: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', label: 'Customer' };
      default:
        return { bg: 'rgba(6, 182, 212, 0.15)', color: '#67e8f9', label: 'System Engine' };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Visual Step Progress Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '24px',
          background: 'rgba(15, 23, 42, 0.7)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <span style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Live Shipment Status
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Ref: <span style={{ color: '#818cf8' }}>{orderNumber}</span>
              <span className={`badge badge-${currentStatus.toLowerCase().replace(/_/g, '-')}`}>
                {currentStatus.replace(/_/g, ' ')}
              </span>
            </h3>
          </div>

          {scheduledDate && (
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>Scheduled Slot</span>
              <div style={{ fontSize: '13px', color: '#f472b6', fontWeight: 700 }}>
                📅 {scheduledDate}
              </div>
            </div>
          )}
        </div>

        {/* Status Steps Flow */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${STATUS_STEPS.length}, 1fr)`,
            gap: '8px',
            position: 'relative',
            padding: '10px 0',
          }}
        >
          {STATUS_STEPS.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx && !isFailed && !isRescheduled;
            const isCurrent = idx === currentStepIdx;
            const Icon = step.icon;

            let circleBg = 'rgba(30, 41, 59, 0.8)';
            let circleBorder = 'rgba(255, 255, 255, 0.1)';
            let iconColor = '#64748b';

            if (isCurrent) {
              if (isFailed) {
                circleBg = 'rgba(239, 68, 68, 0.2)';
                circleBorder = '#ef4444';
                iconColor = '#ef4444';
              } else if (isRescheduled) {
                circleBg = 'rgba(236, 72, 153, 0.2)';
                circleBorder = '#f472b6';
                iconColor = '#f472b6';
              } else {
                circleBg = 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)';
                circleBorder = '#818cf8';
                iconColor = '#ffffff';
              }
            } else if (isCompleted) {
              circleBg = 'rgba(16, 185, 129, 0.15)';
              circleBorder = '#10b981';
              iconColor = '#10b981';
            }

            return (
              <div
                key={step.status}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: circleBg,
                    border: `2px solid ${circleBorder}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '8px',
                    boxShadow: isCurrent ? '0 0 15px rgba(99, 102, 241, 0.5)' : 'none',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <Icon size={20} color={iconColor} />
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: isCurrent ? 800 : 600,
                    color: isCurrent ? '#ffffff' : isCompleted ? '#cbd5e1' : '#64748b',
                  }}
                >
                  {step.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Failed Alert Banner */}
        {isFailed && (
          <div
            style={{
              marginTop: '20px',
              padding: '14px 18px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <AlertTriangle size={24} color="#ef4444" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 800, color: '#fca5a5', fontSize: '14px' }}>
                Delivery Attempt Failed
              </div>
              <div style={{ fontSize: '13px', color: '#fecaca', marginTop: '2px' }}>
                Reason: "{failureReason || 'Customer unreachable / Door locked'}". Please reschedule your delivery slot.
              </div>
            </div>
          </div>
        )}

        {isRescheduled && (
          <div
            style={{
              marginTop: '20px',
              padding: '14px 18px',
              background: 'rgba(236, 72, 153, 0.12)',
              border: '1px solid rgba(236, 72, 153, 0.3)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <RotateCcw size={24} color="#f472b6" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 800, color: '#fbcfe8', fontSize: '14px' }}>
                Rescheduled Delivery Confirmed
              </div>
              <div style={{ fontSize: '13px', color: '#fdf2f8', marginTop: '2px' }}>
                Order will be dispatched on {scheduledDate || 'the requested date'}.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Immutable Tracking History Log */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <h4 style={{ fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="#818cf8" /> Immutable Audit & Tracking History
            </h4>
            <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
              Append-only tamper-proof ledger with cryptographic actor timestamps
            </p>
          </div>
          <span style={{ fontSize: '12px', background: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc', padding: '4px 10px', borderRadius: '12px', fontWeight: 700 }}>
            {timeline.length} Events Logged
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {timeline.map((event, index) => {
            const actorBadge = getActorBadge(event.actorRole);
            return (
              <div
                key={event.id || index}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '14px 16px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'rgba(99, 102, 241, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#818cf8' }}>
                    #{timeline.length - index}
                  </span>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className={`badge badge-${event.status.toLowerCase().replace(/_/g, '-')}`}>
                        {event.status.replace(/_/g, ' ')}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '12px',
                          background: actorBadge.bg,
                          color: actorBadge.color,
                        }}
                      >
                        {event.actorName ? `${event.actorName} (${actorBadge.label})` : actorBadge.label}
                      </span>
                    </div>

                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {new Date(event.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </div>

                  <p style={{ fontSize: '13px', color: '#f8fafc', lineHeight: 1.4 }}>
                    {event.note || 'Status updated'}
                  </p>

                  {event.location && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px', fontSize: '11px', color: '#64748b' }}>
                      <MapPin size={12} /> {event.location}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

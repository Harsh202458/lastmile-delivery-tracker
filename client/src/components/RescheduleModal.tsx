import React, { useState } from 'react';
import { Calendar, Clock, AlertTriangle, X, CheckCircle } from 'lucide-react';
import { api } from '../services/api';
import { Order } from '../types';

interface RescheduleModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
  onRescheduled: () => void;
}

export const RescheduleModal: React.FC<RescheduleModalProps> = ({
  order,
  isOpen,
  onClose,
  onRescheduled,
}) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  const [preferredDate, setPreferredDate] = useState(minDate);
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('Morning (9 AM - 1 PM)');
  const [reason, setReason] = useState('Customer will be available at location');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await api.rescheduleOrder({
        orderId: order.id,
        preferredDate,
        preferredTimeSlot,
        reason,
      });

      onRescheduled();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reschedule order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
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
          maxWidth: '520px',
          padding: '28px',
          background: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
          }}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(236, 72, 153, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Calendar size={22} color="#f472b6" />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Reschedule Delivery</h3>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>
              Reference: <strong style={{ color: '#818cf8' }}>{order.orderNumber}</strong>
            </div>
          </div>
        </div>

        {order.failureReason && (
          <div
            style={{
              padding: '12px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: '10px',
              marginBottom: '18px',
              fontSize: '13px',
              color: '#fca5a5',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <span>Previous Attempt Note: "{order.failureReason}"</span>
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              padding: '10px',
              background: 'rgba(239, 68, 68, 0.15)',
              color: '#fca5a5',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '14px',
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              <Calendar size={13} /> Preferred Delivery Date
            </label>
            <input
              type="date"
              className="form-input"
              value={preferredDate}
              min={minDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Clock size={13} /> Preferred Time Slot
            </label>
            <select
              className="form-select"
              value={preferredTimeSlot}
              onChange={(e) => setPreferredTimeSlot(e.target.value)}
            >
              <option value="Morning (9 AM - 1 PM)">Morning (9 AM - 1 PM)</option>
              <option value="Afternoon (1 PM - 5 PM)">Afternoon (1 PM - 5 PM)</option>
              <option value="Evening (5 PM - 9 PM)">Evening (5 PM - 9 PM)</option>
              <option value="Anytime (9 AM - 8 PM)">Anytime (9 AM - 8 PM)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Customer Note / Gate Instructions</label>
            <textarea
              className="form-textarea"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Leave with security guard or call upon arrival"
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{ flex: 1.5 }}
            >
              {isSubmitting ? 'Rescheduling...' : 'Confirm Reschedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

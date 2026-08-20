import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Box,
  MapPin,
  CreditCard,
  Building2,
  User,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Info,
} from 'lucide-react';
import { api } from '../services/api';
import { PriceCalculationResult, Order } from '../types';

interface OrderCalculatorProps {
  onOrderCreated?: (order: Order) => void;
  isAdmin?: boolean;
}

export const OrderCalculator: React.FC<OrderCalculatorProps> = ({
  onOrderCreated,
  isAdmin = false,
}) => {
  // Form State
  const [pickupAddress, setPickupAddress] = useState('14 Connaught Place, Block B');
  const [pickupPinCode, setPickupPinCode] = useState('110001');
  const [dropAddress, setDropAddress] = useState('Flat 502, Mayur Vihar Phase 1');
  const [dropPinCode, setDropPinCode] = useState('110091');

  const [lengthCm, setLengthCm] = useState<number>(35);
  const [breadthCm, setBreadthCm] = useState<number>(25);
  const [heightCm, setHeightCm] = useState<number>(20);
  const [actualWeightKg, setActualWeightKg] = useState<number>(1.8);

  const [orderType, setOrderType] = useState<'B2B' | 'B2C'>('B2C');
  const [paymentType, setPaymentType] = useState<'PREPAID' | 'COD'>('PREPAID');
  const [notes, setNotes] = useState('');

  // Calculation & Loading State
  const [calcResult, setCalcResult] = useState<PriceCalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);

  // Live preview volumetric weight
  const previewVolumetricKg = Math.round(((lengthCm * breadthCm * heightCm) / 5000) * 1000) / 1000;
  const previewBillableKg = Math.max(actualWeightKg, previewVolumetricKg);

  // Auto calculate price on dimension/pincode changes
  const handleCalculate = async () => {
    setErrorMsg(null);
    setIsCalculating(true);
    try {
      const result = await api.calculatePrice({
        pickupPinCode,
        dropPinCode,
        lengthCm,
        breadthCm,
        heightCm,
        actualWeightKg,
        orderType,
        paymentType,
      });
      setCalcResult(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Rate calculation failed');
      setCalcResult(null);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (pickupPinCode.length >= 6 && dropPinCode.length >= 6) {
        handleCalculate();
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [
    pickupPinCode,
    dropPinCode,
    lengthCm,
    breadthCm,
    heightCm,
    actualWeightKg,
    orderType,
    paymentType,
  ]);

  // Submit & Create Order
  const handleConfirmOrder = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const order = await api.createOrder({
        pickupAddress,
        pickupPinCode,
        dropAddress,
        dropPinCode,
        lengthCm,
        breadthCm,
        heightCm,
        actualWeightKg,
        orderType,
        paymentType,
        notes,
      });

      setSuccessOrder(order);
      if (onOrderCreated) {
        onOrderCreated(order);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuccessOrder(null);
    setCalcResult(null);
  };

  if (successOrder) {
    return (
      <div className="glass-panel" style={{ padding: '36px', textAlign: 'center' }}>
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '2px solid #10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
          }}
        >
          <CheckCircle size={36} color="#10b981" />
        </div>

        <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Order Confirmed & Placed!</h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '6px' }}>
          Your shipment reference has been registered and auto-assigned in the system.
        </p>

        <div
          style={{
            background: 'rgba(30, 41, 59, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '20px',
            maxWidth: '480px',
            margin: '24px auto',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Order Reference:</span>
            <span style={{ fontWeight: 800, color: '#818cf8', fontSize: '14px' }}>
              {successOrder.orderNumber}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Route Type:</span>
            <span style={{ fontWeight: 700, fontSize: '13px' }}>
              {successOrder.pickupZone?.name} ➔ {successOrder.dropZone?.name}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Billable Weight:</span>
            <span style={{ fontWeight: 700, fontSize: '13px' }}>
              {successOrder.billableWeightKg} kg
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Assigned Agent:</span>
            <span style={{ fontWeight: 700, color: '#10b981', fontSize: '13px' }}>
              {successOrder.assignedAgent
                ? `🛵 ${successOrder.assignedAgent.user.name}`
                : 'Searching nearest agent...'}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '10px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <span style={{ fontWeight: 800, fontSize: '15px' }}>Total Amount:</span>
            <span style={{ fontWeight: 800, fontSize: '18px', color: '#10b981' }}>
              ₹{successOrder.totalCharge}
            </span>
          </div>
        </div>

        <button onClick={handleReset} className="btn btn-primary">
          <Calculator size={16} /> Create Another Order
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
      {/* Input Parameters Form */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
          <Box size={20} color="#818cf8" /> Order Specifications
        </h3>

        {errorMsg && (
          <div
            style={{
              padding: '12px 14px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '10px',
              color: '#fca5a5',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={18} /> {errorMsg}
          </div>
        )}

        {/* Order & Payment Type Selection */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Order Category</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setOrderType('B2C')}
                className={`btn btn-sm ${orderType === 'B2C' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1 }}
              >
                <User size={14} /> B2C (Retail)
              </button>
              <button
                type="button"
                onClick={() => setOrderType('B2B')}
                className={`btn btn-sm ${orderType === 'B2B' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1 }}
              >
                <Building2 size={14} /> B2B (Bulk)
              </button>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Payment Mode</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setPaymentType('PREPAID')}
                className={`btn btn-sm ${paymentType === 'PREPAID' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1 }}
              >
                <CreditCard size={14} /> Prepaid
              </button>
              <button
                type="button"
                onClick={() => setPaymentType('COD')}
                className={`btn btn-sm ${paymentType === 'COD' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1 }}
              >
                💵 COD
              </button>
            </div>
          </div>
        </div>

        {/* Origin & Destination */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label className="form-label">
              <MapPin size={13} color="#818cf8" /> Pickup Address
            </label>
            <input
              type="text"
              className="form-input"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="e.g. Connaught Place, Block B"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Pickup Pin Code</label>
            <input
              type="text"
              className="form-input"
              value={pickupPinCode}
              onChange={(e) => setPickupPinCode(e.target.value)}
              placeholder="110001"
              maxLength={6}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label className="form-label">
              <MapPin size={13} color="#10b981" /> Drop Address
            </label>
            <input
              type="text"
              className="form-input"
              value={dropAddress}
              onChange={(e) => setDropAddress(e.target.value)}
              placeholder="e.g. Mayur Vihar Phase 1"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Drop Pin Code</label>
            <input
              type="text"
              className="form-input"
              value={dropPinCode}
              onChange={(e) => setDropPinCode(e.target.value)}
              placeholder="110091"
              maxLength={6}
            />
          </div>
        </div>

        {/* Package Dimensions & Weight */}
        <div style={{ marginTop: '8px' }}>
          <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>
            Package Dimensions & Weight
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>Length (cm)</span>
              <input
                type="number"
                className="form-input"
                value={lengthCm}
                onChange={(e) => setLengthCm(Math.max(1, Number(e.target.value)))}
                min="1"
              />
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>Breadth (cm)</span>
              <input
                type="number"
                className="form-input"
                value={breadthCm}
                onChange={(e) => setBreadthCm(Math.max(1, Number(e.target.value)))}
                min="1"
              />
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>Height (cm)</span>
              <input
                type="number"
                className="form-input"
                value={heightCm}
                onChange={(e) => setHeightCm(Math.max(1, Number(e.target.value)))}
                min="1"
              />
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>Actual Wt (kg)</span>
              <input
                type="number"
                step="0.1"
                className="form-input"
                value={actualWeightKg}
                onChange={(e) => setActualWeightKg(Math.max(0.1, Number(e.target.value)))}
                min="0.1"
              />
            </div>
          </div>
        </div>

        {/* Special Instructions */}
        <div className="form-group" style={{ marginTop: '16px', marginBottom: 0 }}>
          <label className="form-label">Handling Notes / Instructions (Optional)</label>
          <input
            type="text"
            className="form-input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Fragile electronics, deliver after 4 PM"
          />
        </div>
      </div>

      {/* Dynamic Rate Engine Breakdown Card */}
      <div
        className="glass-panel"
        style={{
          padding: '24px',
          background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.85) 0%, rgba(15, 23, 42, 0.95) 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calculator size={20} color="#06b6d4" /> Pricing Engine Breakdown
            </h3>
            <span
              style={{
                fontSize: '11px',
                background: 'rgba(6, 182, 212, 0.15)',
                color: '#67e8f9',
                padding: '3px 8px',
                borderRadius: '8px',
                fontWeight: 700,
              }}
            >
              Zero Hardcoding Config
            </span>
          </div>

          {/* Weight Matrix Box */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              borderRadius: '12px',
              padding: '14px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>
              <span>Formula: (L × B × H) / 5000</span>
              <span>
                ({lengthCm} × {breadthCm} × {heightCm}) / 5000 = <strong>{previewVolumetricKg} kg</strong>
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: '8px', marginTop: '10px' }}>
              <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '8px 10px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Actual Wt</div>
                <div style={{ fontSize: '14px', fontWeight: 800 }}>{actualWeightKg} kg</div>
              </div>

              <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '8px 10px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Volumetric Wt</div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#818cf8' }}>
                  {calcResult ? calcResult.volumetricWeightKg : previewVolumetricKg} kg
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(99, 102, 241, 0.15)',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '10px', color: '#a5b4fc', textTransform: 'uppercase', fontWeight: 700 }}>
                  Billable Weight
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>
                  {calcResult ? calcResult.billableWeightKg : previewBillableKg} kg
                </div>
              </div>
            </div>
          </div>

          {/* Rate Card & Fee Summary */}
          {calcResult ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#94a3b8' }}>Detected Route:</span>
                <span style={{ fontWeight: 700 }}>
                  {calcResult.pickupZone.name} ({calcResult.pickupZone.code}) ➔ {calcResult.dropZone.name} ({calcResult.dropZone.code})
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#94a3b8' }}>Zone Type:</span>
                <span className={`badge ${calcResult.zoneType === 'INTRA' ? 'badge-delivered' : 'badge-assigned'}`}>
                  {calcResult.zoneType === 'INTRA' ? 'INTRA-ZONE (Same Zone)' : 'INTER-ZONE (Cross Zone)'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#94a3b8' }}>Active Rate Card:</span>
                <span style={{ fontWeight: 700, color: '#67e8f9' }}>{calcResult.rateCard.name}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: '#94a3b8' }}>
                  Base Charge (Up to {calcResult.rateCard.baseWeightLimit} kg):
                </span>
                <span style={{ fontWeight: 600 }}>₹{calcResult.baseCharge.toFixed(2)}</span>
              </div>

              {calcResult.weightCharge > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#94a3b8' }}>
                    Extra Weight Charge ({(calcResult.billableWeightKg - calcResult.rateCard.baseWeightLimit).toFixed(2)} kg @ ₹
                    {calcResult.rateCard.perKgRate}/kg):
                  </span>
                  <span style={{ fontWeight: 600 }}>₹{calcResult.weightCharge.toFixed(2)}</span>
                </div>
              )}

              {paymentType === 'COD' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#f59e0b' }}>
                    COD Surcharge ({calcResult.rateCard.codSurchargePct}% fee / min ₹
                    {calcResult.rateCard.minCodFee}):
                  </span>
                  <span style={{ fontWeight: 700, color: '#f59e0b' }}>
                    +₹{calcResult.codSurcharge.toFixed(2)}
                  </span>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '12px',
                  marginTop: '8px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Total Final Rate</div>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#10b981' }}>
                    ₹{calcResult.totalCharge.toFixed(2)}
                  </div>
                </div>

                <span style={{ fontSize: '11px', color: '#64748b' }}>
                  {paymentType === 'COD' ? 'Pay on Delivery' : 'Prepaid Online'}
                </span>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#64748b' }}>
              <Calculator size={32} style={{ margin: '0 auto 8px auto', opacity: 0.5 }} />
              <p style={{ fontSize: '13px' }}>Enter valid 6-digit pin codes to preview rate.</p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleConfirmOrder}
          disabled={!calcResult || isSubmitting}
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '20px', padding: '14px', fontSize: '15px' }}
        >
          {isSubmitting ? (
            'Assigning & Placing Order...'
          ) : (
            <>
              <Sparkles size={18} /> Confirm & Dispatch Order <ArrowRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

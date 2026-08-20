import React, { useState, useEffect } from 'react';
import {
  Shield,
  BarChart3,
  Package,
  MapPin,
  CreditCard,
  Users,
  Bell,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Send,
  Eye,
  Sliders,
  UserCheck,
} from 'lucide-react';
import { api } from '../services/api';
import {
  Order,
  Zone,
  Area,
  RateCard,
  DeliveryAgent,
  NotificationLog,
} from '../types';
import { TrackingTimeline } from '../components/TrackingTimeline';

export const AdminPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'DASHBOARD' | 'ORDERS' | 'ZONES' | 'RATE_CARDS' | 'AGENTS' | 'NOTIFICATIONS'
  >('DASHBOARD');

  // Global Admin Data States
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [rateCards, setRateCards] = useState<RateCard[]>([]);
  const [agents, setAgents] = useState<DeliveryAgent[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);

  // Filtering States
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [orderZoneFilter, setOrderZoneFilter] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // Modals & Action States
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [overrideModalOrder, setOverrideModalOrder] = useState<Order | null>(null);
  const [overrideStatus, setOverrideStatus] = useState<string>('IN_TRANSIT');
  const [overrideReason, setOverrideReason] = useState('Manual operational routing override');

  const [assignModalOrder, setAssignModalOrder] = useState<Order | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');

  // Creation Modals
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneCode, setNewZoneCode] = useState('');

  const [showAreaModal, setShowAreaModal] = useState(false);
  const [areaZoneId, setAreaZoneId] = useState('');
  const [areaPin, setAreaPin] = useState('');
  const [areaName, setAreaName] = useState('');
  const [areaCity, setAreaCity] = useState('');

  const [showRateCardModal, setShowRateCardModal] = useState(false);
  const [rcName, setRcName] = useState('');
  const [rcZoneType, setRcZoneType] = useState<'INTRA' | 'INTER'>('INTRA');
  const [rcOrderType, setRcOrderType] = useState<'B2B' | 'B2C'>('B2C');
  const [rcBaseRate, setRcBaseRate] = useState(50);
  const [rcBaseWeight, setRcBaseWeight] = useState(0.5);
  const [rcPerKgRate, setRcPerKgRate] = useState(15);
  const [rcCodPct, setRcCodPct] = useState(2.0);
  const [rcMinCodFee, setRcMinCodFee] = useState(20);

  const [showAgentModal, setShowAgentModal] = useState(false);
  const [agName, setAgName] = useState('');
  const [agEmail, setAgEmail] = useState('');
  const [agPassword, setAgPassword] = useState('Agent@123');
  const [agPhone, setAgPhone] = useState('');
  const [agZoneId, setAgZoneId] = useState('');
  const [agVehicle, setAgVehicle] = useState('DL 04 EF 9012');

  const [isLoading, setIsLoading] = useState(false);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, ordersRes, zonesRes, areasRes, rateCardsRes, agentsRes, notifsRes] =
        await Promise.all([
          api.getAdminStats(),
          api.getOrders({
            status: orderStatusFilter || undefined,
            zoneId: orderZoneFilter || undefined,
            search: orderSearch || undefined,
          }),
          api.getZones(),
          api.getAreas(),
          api.getRateCards(),
          api.getAgents(),
          api.getNotificationLogs(),
        ]);

      setStats(statsRes);
      setOrders(ordersRes);
      setZones(zonesRes);
      setAreas(areasRes);
      setRateCards(rateCardsRes);
      setAgents(agentsRes);
      setNotifications(notifsRes);

      if (zonesRes.length > 0) {
        setAreaZoneId(zonesRes[0].id);
        setAgZoneId(zonesRes[0].id);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [orderStatusFilter, orderZoneFilter, orderSearch]);

  // Handle Status Override
  const handleExecuteOverride = async () => {
    if (!overrideModalOrder) return;
    try {
      await api.adminOverrideStatus(overrideModalOrder.id, {
        status: overrideStatus,
        reason: overrideReason,
      });
      setOverrideModalOrder(null);
      loadAllData();
    } catch (err: any) {
      alert('Override failed: ' + err.message);
    }
  };

  // Handle Manual or Auto Assign
  const handleAssignAgent = async (autoAssign = false) => {
    if (!assignModalOrder) return;
    try {
      await api.assignAgent(assignModalOrder.id, {
        agentId: autoAssign ? undefined : selectedAgentId,
        autoAssign,
      });
      setAssignModalOrder(null);
      loadAllData();
    } catch (err: any) {
      alert('Assignment failed: ' + err.message);
    }
  };

  // Handle Create Zone
  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createZone({ name: newZoneName, code: newZoneCode });
      setShowZoneModal(false);
      setNewZoneName('');
      setNewZoneCode('');
      loadAllData();
    } catch (err: any) {
      alert('Failed to create zone: ' + err.message);
    }
  };

  // Handle Create Area / Pin Code
  const handleCreateArea = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createArea({
        zoneId: areaZoneId,
        pinCode: areaPin,
        areaName,
        city: areaCity,
        state: 'Delhi',
      });
      setShowAreaModal(false);
      setAreaPin('');
      setAreaName('');
      setAreaCity('');
      loadAllData();
    } catch (err: any) {
      alert('Failed to map pin code: ' + err.message);
    }
  };

  // Handle Create Rate Card
  const handleCreateRateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createRateCard({
        name: rcName,
        zoneType: rcZoneType,
        orderType: rcOrderType,
        baseRate: Number(rcBaseRate),
        baseWeightLimit: Number(rcBaseWeight),
        perKgRate: Number(rcPerKgRate),
        codSurchargePct: Number(rcCodPct),
        minCodFee: Number(rcMinCodFee),
      });
      setShowRateCardModal(false);
      setRcName('');
      loadAllData();
    } catch (err: any) {
      alert('Failed to create rate card: ' + err.message);
    }
  };

  // Handle Create Agent
  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createAgent({
        name: agName,
        email: agEmail,
        password: agPassword,
        phone: agPhone,
        zoneId: agZoneId,
        vehicleNumber: agVehicle,
      });
      setShowAgentModal(false);
      setAgName('');
      setAgEmail('');
      setAgPhone('');
      loadAllData();
    } catch (err: any) {
      alert('Failed to create agent: ' + err.message);
    }
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Admin Title & Navigation Tabs */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Shield size={28} color="#6366f1" /> Operations Command Center
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '2px' }}>
              Live dispatch monitoring, rate card configuration, zone routing, and driver management.
            </p>
          </div>

          <button onClick={loadAllData} className="btn btn-secondary btn-sm">
            <RefreshCw size={14} /> Refresh System Data
          </button>
        </div>

        {/* Tab Selector */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginTop: '20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            paddingBottom: '12px',
            flexWrap: 'wrap',
          }}
        >
          {[
            { key: 'DASHBOARD', label: 'Analytics Dashboard', icon: BarChart3 },
            { key: 'ORDERS', label: `Orders Console (${orders.length})`, icon: Package },
            { key: 'ZONES', label: `Zones & Pins (${zones.length})`, icon: MapPin },
            { key: 'RATE_CARDS', label: `Rate Cards (${rateCards.length})`, icon: CreditCard },
            { key: 'AGENTS', label: `Delivery Fleet (${agents.length})`, icon: Users },
            { key: 'NOTIFICATIONS', label: `Audit Log (${notifications.length})`, icon: Bell },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: ANALYTICS DASHBOARD */}
      {activeTab === 'DASHBOARD' && stats && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Top KPI Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <div className="glass-panel" style={{ padding: '20px' }}>
              <div style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>Total Revenue</div>
              <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '8px', color: '#10b981' }}>
                ₹{stats.totalRevenue.toFixed(2)}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                {stats.totalOrders} Lifetime Orders
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px' }}>
              <div style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>Active Fleet</div>
              <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '8px', color: '#6366f1' }}>
                {stats.agents.available} / {stats.agents.total}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                {stats.agents.busy} Currently on Runs
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px' }}>
              <div style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>In Transit / Out</div>
              <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '8px', color: '#f59e0b' }}>
                {(stats.statusCounts.IN_TRANSIT || 0) + (stats.statusCounts.OUT_FOR_DELIVERY || 0)}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                {stats.statusCounts.OUT_FOR_DELIVERY || 0} Last-Mile Out
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px' }}>
              <div style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>Delivered Rate</div>
              <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '8px', color: '#06b6d4' }}>
                {stats.statusCounts.DELIVERED || 0}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                {stats.statusCounts.FAILED || 0} Failed Attempts
              </div>
            </div>
          </div>

          {/* Lifecycle Status Distribution */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '16px' }}>
              Order Lifecycle State Distribution
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '12px',
              }}
            >
              {Object.entries(stats.statusCounts).map(([status, count]) => (
                <div
                  key={status}
                  style={{
                    background: 'rgba(30, 41, 59, 0.6)',
                    padding: '14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <span className={`badge badge-${status.toLowerCase().replace(/_/g, '-')}`}>
                    {status.replace(/_/g, ' ')}
                  </span>
                  <div style={{ fontSize: '22px', fontWeight: 800, marginTop: '8px' }}>
                    {count as any}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Live Feed */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '16px' }}>
              Recent Dispatch Activity
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {stats.recentOrders.map((ord: any) => (
                <div
                  key={ord.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: 'rgba(30, 41, 59, 0.4)',
                    borderRadius: '10px',
                  }}
                >
                  <div>
                    <strong style={{ color: '#818cf8' }}>{ord.orderNumber}</strong> ({ord.orderType}) •{' '}
                    {ord.pickupZone?.name} ➔ {ord.dropZone?.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className={`badge badge-${ord.status.toLowerCase().replace(/_/g, '-')}`}>
                      {ord.status.replace(/_/g, ' ')}
                    </span>
                    <span style={{ fontWeight: 700, color: '#10b981' }}>₹{ord.totalCharge}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS MANAGEMENT & FILTERS */}
      {activeTab === 'ORDERS' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Filter Bar */}
          <div
            className="glass-panel"
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <input
              type="text"
              placeholder="Search Order Ref, Address, Pin..."
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              className="form-input"
              style={{ maxWidth: '280px' }}
            />

            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="form-select"
              style={{ maxWidth: '180px' }}
            >
              <option value="">All Statuses</option>
              <option value="CREATED">CREATED</option>
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="PICKED_UP">PICKED_UP</option>
              <option value="IN_TRANSIT">IN_TRANSIT</option>
              <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="FAILED">FAILED</option>
              <option value="RESCHEDULED">RESCHEDULED</option>
            </select>

            <select
              value={orderZoneFilter}
              onChange={(e) => setOrderZoneFilter(e.target.value)}
              className="form-select"
              style={{ maxWidth: '180px' }}
            >
              <option value="">All Zones</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>

          {/* Orders Table */}
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th>Customer</th>
                  <th>Route (Pickup ➔ Drop)</th>
                  <th>Weight (Billable)</th>
                  <th>Type / Pay</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Assigned Agent</th>
                  <th>Admin Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <div style={{ fontWeight: 800, color: '#818cf8' }}>{order.orderNumber}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600 }}>{order.customer?.name}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{order.customer?.phone}</div>
                    </td>

                    <td>
                      <div style={{ fontSize: '13px' }}>
                        {order.pickupZone?.name} ➔ {order.dropZone?.name}
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                        {order.pickupPinCode} ➔ {order.dropPinCode}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 700 }}>{order.billableWeightKg} kg</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        (Vol: {order.volumetricWeightKg} kg)
                      </div>
                    </td>

                    <td>
                      <div>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#a5b4fc' }}>
                          {order.orderType}
                        </span>{' '}
                        •{' '}
                        <span style={{ fontSize: '12px', fontWeight: 700, color: order.paymentType === 'COD' ? '#f59e0b' : '#10b981' }}>
                          {order.paymentType}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 800, color: '#10b981' }}>₹{order.totalCharge}</div>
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
                          title="Audit Timeline"
                        >
                          <Eye size={13} />
                        </button>

                        <button
                          onClick={() => {
                            setAssignModalOrder(order);
                            if (agents.length > 0) setSelectedAgentId(agents[0].id);
                          }}
                          className="btn btn-secondary btn-sm"
                          title="Assign Agent"
                        >
                          <UserCheck size={13} /> Assign
                        </button>

                        <button
                          onClick={() => {
                            setOverrideModalOrder(order);
                            setOverrideStatus(order.status);
                          }}
                          className="btn btn-danger btn-sm"
                          title="Override Status"
                        >
                          <Sliders size={13} /> Override
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ZONES & PIN CODES */}
      {activeTab === 'ZONES' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px' }}>
          {/* Zones Column */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Delivery Zones</h3>
              <button onClick={() => setShowZoneModal(true)} className="btn btn-primary btn-sm">
                <Plus size={14} /> Add Zone
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {zones.map((z) => (
                <div
                  key={z.id}
                  style={{
                    padding: '14px',
                    background: 'rgba(30, 41, 59, 0.6)',
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '15px' }}>{z.name}</strong>
                    <span style={{ fontSize: '11px', background: '#4f46e5', color: '#fff', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>
                      {z.code}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                    {z.description || 'Service zone'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                    📍 {z.areas?.length || 0} Registered Pin Codes
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Areas Column */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Pin Code Registry ({areas.length})</h3>
              <button onClick={() => setShowAreaModal(true)} className="btn btn-primary btn-sm">
                <Plus size={14} /> Map Pin Code
              </button>
            </div>

            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Pin Code</th>
                    <th>Area Name</th>
                    <th>Zone</th>
                    <th>City / State</th>
                  </tr>
                </thead>
                <tbody>
                  {areas.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong style={{ color: '#818cf8' }}>{a.pinCode}</strong>
                      </td>
                      <td>{a.areaName}</td>
                      <td>
                        <span className="badge badge-assigned">{a.zone?.name}</span>
                      </td>
                      <td style={{ color: '#94a3b8' }}>
                        {a.city}, {a.state}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RATE CARDS (ZERO HARDCODING CONFIGURATION) */}
      {activeTab === 'RATE_CARDS' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Configurable Rate Cards Engine</h3>
              <p style={{ color: '#94a3b8', fontSize: '13px' }}>
                All pricing formulas, base weight limits, per-kg rates, and COD surcharges are fully dynamic.
              </p>
            </div>

            <button onClick={() => setShowRateCardModal(true)} className="btn btn-primary btn-sm">
              <Plus size={14} /> Add Rate Card
            </button>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Card Name</th>
                  <th>Zone Type</th>
                  <th>Category</th>
                  <th>Base Rate (First X kg)</th>
                  <th>Extra Rate / kg</th>
                  <th>COD Surcharge</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rateCards.map((rc) => (
                  <tr key={rc.id}>
                    <td>
                      <strong>{rc.name}</strong>
                    </td>
                    <td>
                      <span className={`badge ${rc.zoneType === 'INTRA' ? 'badge-delivered' : 'badge-assigned'}`}>
                        {rc.zoneType}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: '#a5b4fc' }}>{rc.orderType}</strong>
                    </td>
                    <td>
                      ₹{rc.baseRate.toFixed(2)}{' '}
                      <span style={{ color: '#94a3b8', fontSize: '11px' }}>
                        (Up to {rc.baseWeightLimit} kg)
                      </span>
                    </td>
                    <td>
                      <strong>₹{rc.perKgRate.toFixed(2)} / kg</strong>
                    </td>
                    <td>
                      <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                        {rc.codSurchargePct}% (min ₹{rc.minCodFee})
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-available">ACTIVE</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: FLEET & AGENTS */}
      {activeTab === 'AGENTS' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Delivery Fleet Roster</h3>
              <p style={{ color: '#94a3b8', fontSize: '13px' }}>
                Manage field delivery partners, zone assignments, and duty availability.
              </p>
            </div>

            <button onClick={() => setShowAgentModal(true)} className="btn btn-primary btn-sm">
              <Plus size={14} /> Register New Driver
            </button>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Agent Name</th>
                  <th>Contact Email / Phone</th>
                  <th>Assigned Home Zone</th>
                  <th>Vehicle Details</th>
                  <th>Duty Availability</th>
                  <th>Active Deliveries</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((ag) => (
                  <tr key={ag.id}>
                    <td>
                      <strong>{ag.user.name}</strong>
                    </td>
                    <td>
                      <div>{ag.user.email}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{ag.phone || ag.user.phone}</div>
                    </td>
                    <td>
                      <span className="badge badge-assigned">{ag.zone.name}</span>
                    </td>
                    <td>
                      {ag.vehicleType || 'Motorcycle'} •{' '}
                      <strong style={{ color: '#cbd5e1' }}>{ag.vehicleNumber}</strong>
                    </td>
                    <td>
                      <span className={`badge badge-${ag.availability.toLowerCase()}`}>
                        {ag.availability}
                      </span>
                    </td>
                    <td>
                      <strong>{ag._count?.assignedOrders || 0} active</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: NOTIFICATIONS & AUDIT LOG */}
      {activeTab === 'NOTIFICATIONS' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Notification & Communication Audit Log</h3>
              <p style={{ color: '#94a3b8', fontSize: '13px' }}>
                Complete trail of email and SMS alerts dispatched for every status change.
              </p>
            </div>
            <span style={{ fontSize: '12px', background: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc', padding: '4px 10px', borderRadius: '12px', fontWeight: 700 }}>
              {notifications.length} Dispatched Alerts
            </span>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Channel</th>
                  <th>Recipient</th>
                  <th>Order Ref</th>
                  <th>Subject / Content</th>
                  <th>Delivery Status</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((n) => (
                  <tr key={n.id}>
                    <td style={{ color: '#94a3b8', fontSize: '12px' }}>
                      {new Date(n.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '6px', fontWeight: 800, background: n.channel === 'EMAIL' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: n.channel === 'EMAIL' ? '#818cf8' : '#10b981' }}>
                        {n.channel}
                      </span>
                    </td>
                    <td>{n.recipient}</td>
                    <td>
                      <strong style={{ color: '#818cf8' }}>{n.order?.orderNumber || 'N/A'}</strong>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{n.subject}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', maxWidth: '350px' }}>
                        {n.body}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-delivered">{n.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Admin Status Override Modal */}
      {overrideModalOrder && (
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
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '28px', background: 'rgba(15, 23, 42, 0.95)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>
              Override Order Status
            </h3>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '16px' }}>
              Order: <strong style={{ color: '#818cf8' }}>{overrideModalOrder.orderNumber}</strong> (Current: {overrideModalOrder.status})
            </div>

            <div className="form-group">
              <label className="form-label">New Status State</label>
              <select
                className="form-select"
                value={overrideStatus}
                onChange={(e) => setOverrideStatus(e.target.value)}
              >
                <option value="CREATED">CREATED</option>
                <option value="ASSIGNED">ASSIGNED</option>
                <option value="PICKED_UP">PICKED_UP</option>
                <option value="IN_TRANSIT">IN_TRANSIT</option>
                <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="FAILED">FAILED</option>
                <option value="RESCHEDULED">RESCHEDULED</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Mandatory Audit Note / Reason</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Reason for administrative override..."
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={() => setOverrideModalOrder(null)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteOverride}
                className="btn btn-danger"
                style={{ flex: 1.5 }}
              >
                Execute Override
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual / Auto Assign Agent Modal */}
      {assignModalOrder && (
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
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '28px', background: 'rgba(15, 23, 42, 0.95)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>
              Assign Delivery Partner
            </h3>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '16px' }}>
              Order: <strong style={{ color: '#818cf8' }}>{assignModalOrder.orderNumber}</strong> • Pickup Zone:{' '}
              {assignModalOrder.pickupZone?.name}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <button
                onClick={() => handleAssignAgent(true)}
                className="btn btn-primary"
                style={{ padding: '14px' }}
              >
                ⚡ Trigger Auto-Assignment (Nearest Available)
              </button>

              <div style={{ textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                — OR SELECT MANUALLY —
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Available Driver</label>
                <select
                  className="form-select"
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                >
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.user.name} ({ag.zone.name}) - [{ag.availability}]
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setAssignModalOrder(null)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleAssignAgent(false)}
                  className="btn btn-primary"
                  style={{ flex: 1.5 }}
                >
                  Assign Selected Driver
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Zone Modal */}
      {showZoneModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <form onSubmit={handleCreateZone} className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '28px', background: 'rgba(15,23,42,0.95)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>Create Delivery Zone</h3>
            <div className="form-group">
              <label className="form-label">Zone Name</label>
              <input type="text" className="form-input" value={newZoneName} onChange={(e) => setNewZoneName(e.target.value)} placeholder="e.g. Zone Central" required />
            </div>
            <div className="form-group">
              <label className="form-label">Zone Code</label>
              <input type="text" className="form-input" value={newZoneCode} onChange={(e) => setNewZoneCode(e.target.value)} placeholder="e.g. DEL-C" required />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="button" onClick={() => setShowZoneModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>Create Zone</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Area Pin Modal */}
      {showAreaModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <form onSubmit={handleCreateArea} className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '28px', background: 'rgba(15,23,42,0.95)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>Map Pin Code to Zone</h3>
            <div className="form-group">
              <label className="form-label">Target Zone</label>
              <select className="form-select" value={areaZoneId} onChange={(e) => setAreaZoneId(e.target.value)} required>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.name} ({z.code})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Pin Code (6 digits)</label>
              <input type="text" className="form-input" value={areaPin} onChange={(e) => setAreaPin(e.target.value)} placeholder="110001" maxLength={6} required />
            </div>
            <div className="form-group">
              <label className="form-label">Area / Locality Name</label>
              <input type="text" className="form-input" value={areaName} onChange={(e) => setAreaName(e.target.value)} placeholder="e.g. Karol Bagh" required />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input type="text" className="form-input" value={areaCity} onChange={(e) => setAreaCity(e.target.value)} placeholder="Delhi" required />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="button" onClick={() => setShowAreaModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>Save Pin Code</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Rate Card Modal */}
      {showRateCardModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <form onSubmit={handleCreateRateCard} className="glass-panel" style={{ width: '100%', maxWidth: '520px', padding: '28px', background: 'rgba(15,23,42,0.95)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>Configure New Rate Card</h3>
            <div className="form-group">
              <label className="form-label">Rate Card Label</label>
              <input type="text" className="form-input" value={rcName} onChange={(e) => setRcName(e.target.value)} placeholder="e.g. Express Air Freight" required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Zone Type</label>
                <select className="form-select" value={rcZoneType} onChange={(e) => setRcZoneType(e.target.value as any)}>
                  <option value="INTRA">INTRA-ZONE (Same Zone)</option>
                  <option value="INTER">INTER-ZONE (Cross Zone)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={rcOrderType} onChange={(e) => setRcOrderType(e.target.value as any)}>
                  <option value="B2C">B2C (Retail)</option>
                  <option value="B2B">B2B (Bulk/Commercial)</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Base Rate (₹)</label>
                <input type="number" className="form-input" value={rcBaseRate} onChange={(e) => setRcBaseRate(Number(e.target.value))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Included Weight (kg)</label>
                <input type="number" step="0.1" className="form-input" value={rcBaseWeight} onChange={(e) => setRcBaseWeight(Number(e.target.value))} required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Per-Kg Rate (₹)</label>
                <input type="number" className="form-input" value={rcPerKgRate} onChange={(e) => setRcPerKgRate(Number(e.target.value))} required />
              </div>
              <div className="form-group">
                <label className="form-label">COD Surcharge %</label>
                <input type="number" step="0.1" className="form-input" value={rcCodPct} onChange={(e) => setRcCodPct(Number(e.target.value))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Min COD Fee (₹)</label>
                <input type="number" className="form-input" value={rcMinCodFee} onChange={(e) => setRcMinCodFee(Number(e.target.value))} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="button" onClick={() => setShowRateCardModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>Save Rate Card</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Agent Modal */}
      {showAgentModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <form onSubmit={handleCreateAgent} className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '28px', background: 'rgba(15,23,42,0.95)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>Register Delivery Partner</h3>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-input" value={agName} onChange={(e) => setAgName(e.target.value)} placeholder="e.g. Sunil Kumar" required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Login Email</label>
                <input type="email" className="form-input" value={agEmail} onChange={(e) => setAgEmail(e.target.value)} placeholder="sunil@delivery.com" required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input type="password" className="form-input" value={agPassword} onChange={(e) => setAgPassword(e.target.value)} required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input type="text" className="form-input" value={agPhone} onChange={(e) => setAgPhone(e.target.value)} placeholder="+91 9988771122" required />
              </div>
              <div className="form-group">
                <label className="form-label">Home Zone</label>
                <select className="form-select" value={agZoneId} onChange={(e) => setAgZoneId(e.target.value)} required>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Vehicle Registration Number</label>
              <input type="text" className="form-input" value={agVehicle} onChange={(e) => setAgVehicle(e.target.value)} placeholder="DL 02 AB 5678" required />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="button" onClick={() => setShowAgentModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>Create Account</button>
            </div>
          </form>
        </div>
      )}

      {/* Selected Order Timeline Modal */}
      {selectedOrder && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto', padding: '28px', background: 'rgba(15,23,42,0.95)', position: 'relative' }}>
            <button onClick={() => setSelectedOrder(null)} className="btn btn-secondary btn-sm" style={{ position: 'absolute', top: '20px', right: '20px' }}>Close ✕</button>
            <TrackingTimeline currentStatus={selectedOrder.status} timeline={selectedOrder.trackingHistory || []} orderNumber={selectedOrder.orderNumber} failureReason={selectedOrder.failureReason} scheduledDate={selectedOrder.scheduledDate} />
          </div>
        </div>
      )}
    </div>
  );
};

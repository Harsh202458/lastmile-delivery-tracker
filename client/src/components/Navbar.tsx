import React from 'react';
import { Package, Shield, Truck, User as UserIcon, LogOut, Search, RefreshCw } from 'lucide-react';
import { User, Role } from '../types';

interface NavbarProps {
  currentUser: User | null;
  currentRole: Role | 'TRACK';
  onSwitchRole: (role: Role | 'TRACK') => void;
  onLogout: () => void;
  onQuickTrack: (orderNumber: string) => void;
  onRefresh?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentRole,
  onSwitchRole,
  onLogout,
  onQuickTrack,
  onRefresh,
}) => {
  const [trackQuery, setTrackQuery] = React.useState('');

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackQuery.trim()) {
      onQuickTrack(trackQuery.trim().toUpperCase());
      setTrackQuery('');
    }
  };

  return (
    <header
      style={{
        background: 'rgba(15, 23, 42, 0.92)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '12px 24px',
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        {/* Brand Logo */}
        <div
          onClick={() => onSwitchRole(currentUser ? currentUser.role : 'TRACK')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
            }}
          >
            <Package size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '18px', letterSpacing: '-0.5px' }}>
              LastMile<span style={{ color: '#818cf8' }}>Tracker</span>
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
              Enterprise Logistics Platform
            </div>
          </div>
        </div>

        {/* Global Track Input */}
        <form
          onSubmit={handleTrackSubmit}
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(30, 41, 59, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '24px',
            padding: '4px 14px',
            width: '280px',
          }}
        >
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Track ORD-2026-XXXX..."
            value={trackQuery}
            onChange={(e) => setTrackQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#f8fafc',
              fontSize: '13px',
              padding: '6px 10px',
              width: '100%',
              fontFamily: 'inherit',
            }}
          />
        </form>

        {/* Role Switcher & User Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Quick Role Switcher Buttons */}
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
              onClick={() => onSwitchRole('CUSTOMER')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: currentRole === 'CUSTOMER' ? '#4f46e5' : 'transparent',
                color: currentRole === 'CUSTOMER' ? '#ffffff' : '#94a3b8',
                transition: 'all 0.2s',
              }}
            >
              <UserIcon size={14} /> Customer
            </button>

            <button
              onClick={() => onSwitchRole('AGENT')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: currentRole === 'AGENT' ? '#4f46e5' : 'transparent',
                color: currentRole === 'AGENT' ? '#ffffff' : '#94a3b8',
                transition: 'all 0.2s',
              }}
            >
              <Truck size={14} /> Agent
            </button>

            <button
              onClick={() => onSwitchRole('ADMIN')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: currentRole === 'ADMIN' ? '#4f46e5' : 'transparent',
                color: currentRole === 'ADMIN' ? '#ffffff' : '#94a3b8',
                transition: 'all 0.2s',
              }}
            >
              <Shield size={14} /> Admin
            </button>

            <button
              onClick={() => onSwitchRole('TRACK')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: currentRole === 'TRACK' ? '#06b6d4' : 'transparent',
                color: currentRole === 'TRACK' ? '#ffffff' : '#94a3b8',
                transition: 'all 0.2s',
              }}
            >
              <Search size={14} /> Live Track
            </button>
          </div>

          {onRefresh && (
            <button
              onClick={onRefresh}
              title="Refresh Data"
              className="btn btn-secondary btn-sm"
              style={{ padding: '8px', borderRadius: '10px' }}
            >
              <RefreshCw size={15} />
            </button>
          )}

          {currentUser ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                paddingLeft: '8px',
                borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                  {currentUser.name}
                </div>
                <div style={{ fontSize: '11px', color: '#818cf8', fontWeight: 600 }}>
                  {currentUser.role}
                </div>
              </div>

              <button
                onClick={onLogout}
                title="Logout"
                className="btn btn-secondary btn-sm"
                style={{ padding: '8px', borderRadius: '10px' }}
              >
                <LogOut size={15} color="#ef4444" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};

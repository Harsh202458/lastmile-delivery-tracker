import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { CustomerPortal } from './views/CustomerPortal';
import { AgentPortal } from './views/AgentPortal';
import { AdminPortal } from './views/AdminPortal';
import { PublicTracking } from './views/PublicTracking';
import { api } from './services/api';
import { User, Role } from './types';
import { KeyRound, UserCheck, Shield, Truck, Package } from 'lucide-react';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentRole, setCurrentRole] = useState<Role | 'TRACK'>('CUSTOMER');
  const [quickTrackRef, setQuickTrackRef] = useState<string | undefined>(undefined);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Auto-login with default demo customer on first boot for smooth experience
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.getProfile();
          setCurrentUser(res.user);
          setCurrentRole(res.user.role);
          return;
        } catch (e) {
          localStorage.removeItem('token');
        }
      }

      // Default demo login as Customer
      await handleDemoLogin('customer@gmail.com', 'Customer@123', 'CUSTOMER');
    };

    initAuth();
  }, []);

  const handleDemoLogin = async (email: string, pass: string, targetRole: Role) => {
    setIsLoggingIn(true);
    try {
      const res = await api.login(email, pass);
      localStorage.setItem('token', res.token);
      setCurrentUser(res.user);
      setCurrentRole(targetRole);
    } catch (err: any) {
      console.error('Login error', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSwitchRole = async (targetRole: Role | 'TRACK') => {
    if (targetRole === 'TRACK') {
      setCurrentRole('TRACK');
      return;
    }

    if (targetRole === 'ADMIN') {
      await handleDemoLogin('admin@deliverytracker.com', 'Admin@123', 'ADMIN');
    } else if (targetRole === 'AGENT') {
      await handleDemoLogin('agent.rahul@deliverytracker.com', 'Agent@123', 'AGENT');
    } else {
      await handleDemoLogin('customer@gmail.com', 'Customer@123', 'CUSTOMER');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setCurrentRole('TRACK');
  };

  const handleQuickTrack = (orderNumber: string) => {
    setQuickTrackRef(orderNumber);
    setCurrentRole('TRACK');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        currentUser={currentUser}
        currentRole={currentRole}
        onSwitchRole={handleSwitchRole}
        onLogout={handleLogout}
        onQuickTrack={handleQuickTrack}
      />

      {/* Main View Container */}
      <main style={{ flex: 1, paddingBottom: '60px' }}>
        {currentRole === 'TRACK' && <PublicTracking initialOrderNumber={quickTrackRef} />}
        {currentRole === 'CUSTOMER' && <CustomerPortal />}
        {currentRole === 'AGENT' && <AgentPortal currentUser={currentUser} />}
        {currentRole === 'ADMIN' && <AdminPortal />}
      </main>

      {/* Global Quick Demo Switcher Bar at Bottom */}
      <footer
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '8px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          zIndex: 40,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#94a3b8' }}>
          <KeyRound size={14} color="#818cf8" />
          <strong style={{ color: '#f8fafc' }}>Quick Demo Switcher:</strong>
          <span>Click any role to test full end-to-end features:</span>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => handleSwitchRole('CUSTOMER')}
            disabled={isLoggingIn}
            className={`btn btn-sm ${currentRole === 'CUSTOMER' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            <UserCheck size={12} /> Customer Mode
          </button>

          <button
            onClick={() => handleSwitchRole('AGENT')}
            disabled={isLoggingIn}
            className={`btn btn-sm ${currentRole === 'AGENT' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            <Truck size={12} /> Delivery Agent Mode
          </button>

          <button
            onClick={() => handleSwitchRole('ADMIN')}
            disabled={isLoggingIn}
            className={`btn btn-sm ${currentRole === 'ADMIN' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            <Shield size={12} /> Admin Operations Mode
          </button>

          <button
            onClick={() => setCurrentRole('TRACK')}
            className={`btn btn-sm ${currentRole === 'TRACK' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            <Package size={12} /> Public Tracking
          </button>
        </div>
      </footer>
    </div>
  );
};

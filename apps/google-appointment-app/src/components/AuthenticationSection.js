import React, { useState, useEffect } from 'react';
import { 
  checkGoogleAuth, 
  checkMondayAuth, 
  initiateGoogleAuth, 
  initiateMondayAuth,
  revokeGoogleAuth
} from '../services/api';

const AuthenticationSection = ({ userId, onAuthComplete }) => {
  const [googleAuth, setGoogleAuth] = useState({ authenticated: false, loading: true });
  const [mondayAuth, setMondayAuth] = useState({ authenticated: false, loading: true });
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuthStatus();
  }, [userId]);

  const checkAuthStatus = async () => {
    if (!userId) return;

    try {
      setGoogleAuth(prev => ({ ...prev, loading: true }));
      setMondayAuth(prev => ({ ...prev, loading: true }));

      const [googleStatus, mondayStatus] = await Promise.all([
        checkGoogleAuth(userId),
        checkMondayAuth(userId)
      ]);

      setGoogleAuth({
        authenticated: googleStatus.authenticated,
        expiresAt: googleStatus.expiresAt,
        loading: false
      });

      setMondayAuth({
        authenticated: mondayStatus.authenticated,
        expiresAt: mondayStatus.expiresAt,
        loading: false
      });

      if (googleStatus.authenticated && mondayStatus.authenticated && onAuthComplete) {
        onAuthComplete();
      }
    } catch (err) {
      console.error('Error checking auth status:', err);
      setError('Failed to check authentication status');
      setGoogleAuth(prev => ({ ...prev, loading: false }));
      setMondayAuth(prev => ({ ...prev, loading: false }));
    }
  };

  const handleGoogleConnect = async () => {
    try {
      setError(null);
      await initiateGoogleAuth(userId);
      await checkAuthStatus();
    } catch (err) {
      console.error('Google authentication error:', err);
      setError(err.message || 'Failed to authenticate with Google');
    }
  };

  const handleMondayConnect = async () => {
    try {
      setError(null);
      await initiateMondayAuth(userId);
      await checkAuthStatus();
    } catch (err) {
      console.error('Monday authentication error:', err);
      setError(err.message || 'Failed to authenticate with monday.com');
    }
  };

  const handleGoogleDisconnect = async () => {
    try {
      setError(null);
      await revokeGoogleAuth(userId);
      await checkAuthStatus();
    } catch (err) {
      console.error('Error disconnecting Google:', err);
      setError('Failed to disconnect Google Calendar');
    }
  };

  const AuthCard = ({ title, icon, authenticated, loading, onConnect, onDisconnect, expiresAt }) => (
    <div style={{
      border: '1px solid #d0d4e4',
      borderRadius: '8px',
      padding: '20px',
      marginBottom: '16px',
      backgroundColor: '#ffffff'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
        <i className={`${icon} fa-2x`} style={{ 
          marginRight: '12px',
          color: authenticated ? '#00c875' : '#c4c4c4'
        }} />
        <div style={{ flex: 1 }}>
          <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
            {title}
          </h4>
          {authenticated && expiresAt && (
            <div style={{ fontSize: '12px', color: '#676879', marginTop: '4px' }}>
              Connected until {new Date(expiresAt).toLocaleDateString()}
            </div>
          )}
        </div>
        <div style={{
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor: authenticated ? '#00c875' : '#c4c4c4'
        }} />
      </div>

      {loading ? (
        <button className="btn btn-secondary" disabled style={{ width: '100%' }}>
          Checking...
        </button>
      ) : authenticated ? (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className="btn btn-outline-success" 
            disabled
            style={{ flex: 1 }}
          >
            <i className="fas fa-check-circle" /> Connected
          </button>
          {onDisconnect && (
            <button 
              className="btn btn-outline-danger"
              onClick={onDisconnect}
              style={{ flex: 0 }}
            >
              <i className="fas fa-unlink" /> Disconnect
            </button>
          )}
        </div>
      ) : (
        <button 
          className="btn btn-primary" 
          onClick={onConnect}
          style={{ width: '100%' }}
        >
          <i className="fas fa-plug" /> Connect {title}
        </button>
      )}
    </div>
  );

  const bothAuthenticated = googleAuth.authenticated && mondayAuth.authenticated;

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: '#323338'
      }}>
        <i className="fas fa-key" /> Step 1: Connect Your Accounts
      </h3>

      <p style={{ color: '#676879', marginBottom: '20px' }}>
        Connect both Google Calendar and monday.com to enable automatic appointment syncing.
      </p>

      {error && (
        <div className="alert alert-danger" role="alert" style={{ marginBottom: '16px' }}>
          <i className="fas fa-exclamation-triangle" /> {error}
        </div>
      )}

      <AuthCard
        title="Google Calendar"
        icon="fab fa-google"
        authenticated={googleAuth.authenticated}
        loading={googleAuth.loading}
        onConnect={handleGoogleConnect}
        onDisconnect={handleGoogleDisconnect}
        expiresAt={googleAuth.expiresAt}
      />

      <AuthCard
        title="monday.com"
        icon="fas fa-calendar-check"
        authenticated={mondayAuth.authenticated}
        loading={mondayAuth.loading}
        onConnect={handleMondayConnect}
        expiresAt={mondayAuth.expiresAt}
      />

      {bothAuthenticated && (
        <div className="alert alert-success" role="alert" style={{ marginTop: '16px' }}>
          <i className="fas fa-check-circle" /> Both accounts connected successfully! You can now proceed to the next step.
        </div>
      )}
    </div>
  );
};

export default AuthenticationSection;







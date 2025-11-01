import React, { useState } from 'react';
import { startSync, stopSync, manualSync } from '../services/api';

const SyncControl = ({ userId, isActive, webhookExpiration, onSyncStatusChange }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleStartSync = async () => {
    try {
      setLoading(true);
      setError(null);
      await startSync(userId);
      if (onSyncStatusChange) {
        onSyncStatusChange(true);
      }
    } catch (err) {
      console.error('Error starting sync:', err);
      setError(err.message || 'Failed to start sync');
    } finally {
      setLoading(false);
    }
  };

  const handleStopSync = async () => {
    if (!window.confirm('Are you sure you want to stop syncing? You can restart it anytime.')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await stopSync(userId);
      if (onSyncStatusChange) {
        onSyncStatusChange(false);
      }
    } catch (err) {
      console.error('Error stopping sync:', err);
      setError(err.message || 'Failed to stop sync');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSync = async () => {
    try {
      setLoading(true);
      setError(null);
      await manualSync(userId);
      // Show success message
      alert('Manual sync completed! Check the sync logs and your board for updates.');
      // Trigger refresh of sync logs
      if (onSyncStatusChange) {
        onSyncStatusChange(true); // This will trigger a refresh
      }
    } catch (err) {
      console.error('Error during manual sync:', err);
      setError(err.message || 'Failed to perform manual sync');
    } finally {
      setLoading(false);
    }
  };

  const formatExpirationDate = (expiration) => {
    if (!expiration) return 'Unknown';
    const date = new Date(expiration);
    return date.toLocaleString();
  };

  const getExpirationWarning = () => {
    if (!webhookExpiration) return null;
    
    const now = Date.now();
    const expiration = new Date(webhookExpiration).getTime();
    const daysUntilExpiration = Math.floor((expiration - now) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiration < 0) {
      return { level: 'danger', message: 'Webhook has expired! Please restart sync.' };
    } else if (daysUntilExpiration < 2) {
      return { level: 'warning', message: `Webhook expires in ${daysUntilExpiration} day(s)` };
    }
    return null;
  };

  const expirationWarning = getExpirationWarning();

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: '#323338'
      }}>
        <i className="fas fa-sync-alt" /> Step 5: Activate Sync
      </h3>

      <p style={{ color: '#676879', marginBottom: '16px' }}>
        Start automatic syncing between Google Calendar and your monday.com board.
      </p>

      {error && (
        <div className="alert alert-danger" role="alert" style={{ marginBottom: '16px' }}>
          <i className="fas fa-exclamation-triangle" /> {error}
        </div>
      )}

      {expirationWarning && (
        <div className={`alert alert-${expirationWarning.level}`} role="alert" style={{ marginBottom: '16px' }}>
          <i className="fas fa-clock" /> {expirationWarning.message}
        </div>
      )}

      <div style={{
        border: '1px solid #d0d4e4',
        borderRadius: '8px',
        padding: '20px',
        backgroundColor: '#ffffff'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '4px' }}>
              Sync Status
            </div>
            <div style={{ fontSize: '14px', color: '#676879' }}>
              {isActive ? (
                <>
                  <span style={{ color: '#00c875' }}>
                    <i className="fas fa-check-circle" /> Active
                  </span>
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>
                    Webhook expires: {formatExpirationDate(webhookExpiration)}
                  </div>
                </>
              ) : (
                <span style={{ color: '#c4c4c4' }}>
                  <i className="fas fa-pause-circle" /> Inactive
                </span>
              )}
            </div>
          </div>

          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: isActive ? '#e6f4ea' : '#f6f7fb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            color: isActive ? '#00c875' : '#c4c4c4'
          }}>
            <i className={`fas ${isActive ? 'fa-sync-alt' : 'fa-pause'}`} />
          </div>
        </div>

        {isActive ? (
          <>
            <button
              className="btn btn-primary"
              onClick={handleManualSync}
              disabled={loading}
              style={{ width: '100%', marginTop: '12px' }}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />
                  Syncing...
                </>
              ) : (
                <>
                  <i className="fas fa-refresh" style={{ marginRight: '8px' }} />
                  Manual Sync
                </>
              )}
            </button>
            <button
              className="btn btn-danger"
              onClick={handleStopSync}
              disabled={loading}
              style={{ width: '100%', marginTop: '12px' }}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />
                  Stopping...
                </>
              ) : (
                <>
                  <i className="fas fa-stop-circle" style={{ marginRight: '8px' }} />
                  Stop Sync
                </>
              )}
            </button>
          </>
        ) : (
          <button
            className="btn btn-success"
            onClick={handleStartSync}
            disabled={loading}
            style={{ width: '100%', marginTop: '12px' }}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />
                Starting...
              </>
            ) : (
              <>
                <i className="fas fa-play-circle" style={{ marginRight: '8px' }} />
                Start Sync
              </>
            )}
          </button>
        )}

        <div style={{
          marginTop: '16px',
          padding: '12px',
          backgroundColor: '#f6f7fb',
          borderRadius: '4px',
          fontSize: '13px',
          color: '#676879'
        }}>
          <i className="fas fa-info-circle" style={{ marginRight: '8px' }} />
          When sync is active, new appointments and changes will automatically appear in your monday.com board.
        </div>
      </div>
    </div>
  );
};

export default SyncControl;


import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const BACKEND_URL = 'https://calsync-a36c94478b4e.herokuapp.com';

const DashboardWidget = ({ fontCol, bgCol, userid }) => {
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSyncStatus();
    // Refresh status every 30 seconds
    const interval = setInterval(loadSyncStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadSyncStatus = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BACKEND_URL}/api/sync-status/${userid}`);
      setSyncStatus(response.data);
      setError('');
    } catch (error) {
      setError('Failed to load sync status');
      console.error('Error loading sync status:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatLastSync = (timestamp) => {
    if (!timestamp) return 'Never';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return '#28a745';
      case 'error': return '#dc3545';
      case 'info': return '#17a2b8';
      default: return fontCol;
    }
  };

  if (loading) {
    return (
      <div className="widget-container" style={{ padding: '15px', backgroundColor: bgCol }}>
        <div style={{ textAlign: 'center', color: fontCol }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
          <p>Loading sync status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="widget-container" style={{ padding: '15px', backgroundColor: bgCol }}>
      <div className="widget-header" style={{ marginBottom: '15px' }}>
        <h3 style={{ color: fontCol, margin: '0 0 10px 0', fontSize: '18px' }}>
          📅 Calendar Sync Status
        </h3>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          marginBottom: '10px' 
        }}>
          <div style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: syncStatus?.isActive ? '#28a745' : '#dc3545',
            marginRight: '8px'
          }}></div>
          <span style={{ color: fontCol, fontSize: '14px' }}>
            {syncStatus?.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ 
          margin: "10px 0", 
          padding: "8px", 
          fontSize: "12px" 
        }}>
          {error}
        </div>
      )}

      <div className="widget-content">
        <div style={{ marginBottom: '15px' }}>
          <p style={{ color: fontCol, margin: '5px 0', fontSize: '14px' }}>
            <strong>Last Sync:</strong> {formatLastSync(syncStatus?.lastSync)}
          </p>
          
          {syncStatus?.logs && syncStatus.logs.length > 0 && (
            <div>
              <p style={{ color: fontCol, margin: '10px 0 5px 0', fontSize: '14px' }}>
                <strong>Recent Activity:</strong>
              </p>
              <div style={{ 
                maxHeight: '120px', 
                overflowY: 'auto', 
                border: '1px solid #ccc', 
                padding: '8px',
                backgroundColor: bgCol === '#ffffff' ? '#f8f9fa' : '#2d3748',
                borderRadius: '4px'
              }}>
                {syncStatus.logs.slice(0, 5).map((log, index) => (
                  <div key={index} style={{ 
                    marginBottom: '4px', 
                    fontSize: '11px',
                    color: getStatusColor(log.status)
                  }}>
                    <div style={{ fontWeight: 'bold' }}>
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </div>
                    <div>{log.action}</div>
                    {log.eventName && (
                      <div style={{ fontStyle: 'italic', opacity: 0.8 }}>
                        {log.eventName}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ textAlign: 'center' }}>
          <button 
            className="btn btn-primary btn-sm" 
            onClick={() => window.open(window.location.href.replace('dashboardWidget', 'boardView'), '_blank')}
            style={{ 
              fontSize: '12px', 
              padding: '6px 12px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Configure Sync
          </button>
        </div>
      </div>

      <div className="widget-footer" style={{ 
        marginTop: '15px', 
        paddingTop: '10px', 
        borderTop: '1px solid #ccc',
        fontSize: '11px',
        color: fontCol,
        opacity: 0.7
      }}>
        <p style={{ margin: '0' }}>
          Google Calendar → Monday.com
        </p>
      </div>
    </div>
  );
};

export default DashboardWidget;

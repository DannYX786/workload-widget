import React from 'react';

const StatusIndicator = ({ status, lastSync, stats }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'connected':
        return '#00c875'; // Monday green
      case 'syncing':
        return '#fdab3d'; // Monday orange
      case 'error':
        return '#e2445c'; // Monday red
      case 'disconnected':
      default:
        return '#c4c4c4'; // Monday gray
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return 'Connected & Syncing';
      case 'syncing':
        return 'Syncing...';
      case 'error':
        return 'Error';
      case 'disconnected':
      default:
        return 'Not Connected';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      padding: '16px', 
      backgroundColor: '#f6f7fb',
      borderRadius: '8px',
      marginBottom: '16px'
    }}>
      <div style={{
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        backgroundColor: getStatusColor(),
        marginRight: '12px',
        animation: status === 'syncing' ? 'pulse 2s infinite' : 'none'
      }} />
      
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
          {getStatusText()}
        </div>
        <div style={{ fontSize: '12px', color: '#676879' }}>
          Last sync: {formatDate(lastSync)}
        </div>
      </div>
      
      {stats && (
        <div style={{ 
          display: 'flex', 
          gap: '16px',
          fontSize: '14px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 'bold', color: '#00c875' }}>
              {stats.success || 0}
            </div>
            <div style={{ fontSize: '11px', color: '#676879' }}>
              Synced
            </div>
          </div>
          {stats.errors > 0 && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 'bold', color: '#e2445c' }}>
                {stats.errors || 0}
              </div>
              <div style={{ fontSize: '11px', color: '#676879' }}>
                Errors
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StatusIndicator;







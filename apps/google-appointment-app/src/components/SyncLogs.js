import React, { useState, useEffect } from 'react';
import { getSyncLogs } from '../services/api';

const SyncLogs = ({ userId, refreshTrigger }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, success, error
  const [limit, setLimit] = useState(20);

  useEffect(() => {
    fetchLogs();
  }, [userId, refreshTrigger, limit]);

  const fetchLogs = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await getSyncLogs(userId, limit);
      setLogs(response.logs || []);
    } catch (err) {
      console.error('Error fetching sync logs:', err);
      setError(err.message || 'Failed to fetch sync logs');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredLogs = () => {
    if (filter === 'all') return logs;
    return logs.filter(log => log.status === filter);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <i className="fas fa-check-circle" style={{ color: '#00c875' }} />;
      case 'error':
        return <i className="fas fa-times-circle" style={{ color: '#e2445c' }} />;
      case 'info':
        return <i className="fas fa-info-circle" style={{ color: '#0073ea' }} />;
      default:
        return <i className="fas fa-circle" style={{ color: '#c4c4c4' }} />;
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const getActionLabel = (action) => {
    const labels = {
      'ITEM_CREATED': 'Item Created',
      'ITEM_UPDATED': 'Item Updated',
      'ITEM_DELETED': 'Item Deleted',
      'SYNC_STARTED': 'Sync Started',
      'SYNC_STOPPED': 'Sync Stopped',
      'INITIAL_SYNC_STARTED': 'Initial Sync Started',
      'INITIAL_SYNC_COMPLETED': 'Initial Sync Completed',
      'EVENT_PROCESSING_FAILED': 'Processing Failed',
      'TOKEN_REFRESH_FAILED': 'Token Refresh Failed'
    };
    return labels[action] || action;
  };

  const filteredLogs = getFilteredLogs();

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: '#323338'
      }}>
        <i className="fas fa-list-alt" /> Sync Logs
      </h3>

      <p style={{ color: '#676879', marginBottom: '16px' }}>
        View the history of sync activities and any errors that occurred.
      </p>

      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '16px',
        flexWrap: 'wrap'
      }}>
        <div className="btn-group" role="group">
          <button
            type="button"
            className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setFilter('all')}
          >
            All ({logs.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'success' ? 'btn-success' : 'btn-outline-secondary'}`}
            onClick={() => setFilter('success')}
          >
            Success ({logs.filter(l => l.status === 'success').length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'error' ? 'btn-danger' : 'btn-outline-secondary'}`}
            onClick={() => setFilter('error')}
          >
            Errors ({logs.filter(l => l.status === 'error').length})
          </button>
        </div>

        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={fetchLogs}
          disabled={loading}
        >
          <i className="fas fa-sync-alt" /> Refresh
        </button>

        <select
          className="form-select form-select-sm"
          style={{ width: 'auto' }}
          value={limit}
          onChange={(e) => setLimit(parseInt(e.target.value))}
        >
          <option value="20">Last 20</option>
          <option value="50">Last 50</option>
          <option value="100">Last 100</option>
        </select>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert" style={{ marginBottom: '16px' }}>
          <i className="fas fa-exclamation-triangle" /> {error}
        </div>
      )}

      <div style={{
        border: '1px solid #d0d4e4',
        borderRadius: '8px',
        backgroundColor: '#ffffff',
        maxHeight: '400px',
        overflowY: 'auto'
      }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#676879' }}>
            <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />
            Loading logs...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#676879' }}>
            <i className="fas fa-inbox" style={{ fontSize: '32px', marginBottom: '12px', display: 'block' }} />
            {filter === 'all' ? 'No logs yet' : `No ${filter} logs`}
          </div>
        ) : (
          <div>
            {filteredLogs.map((log, index) => (
              <div
                key={log.id || index}
                style={{
                  padding: '16px',
                  borderBottom: index < filteredLogs.length - 1 ? '1px solid #e6e9ef' : 'none',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}
              >
                <div style={{ fontSize: '18px', paddingTop: '2px' }}>
                  {getStatusIcon(log.status)}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ 
                    fontWeight: 'bold', 
                    marginBottom: '4px',
                    fontSize: '14px'
                  }}>
                    {getActionLabel(log.action)}
                  </div>

                  {log.eventName && (
                    <div style={{ 
                      fontSize: '13px', 
                      color: '#323338',
                      marginBottom: '4px'
                    }}>
                      {log.eventName}
                    </div>
                  )}

                  {log.error && (
                    <div style={{ 
                      fontSize: '12px', 
                      color: '#e2445c',
                      backgroundColor: '#ffeaed',
                      padding: '6px 8px',
                      borderRadius: '4px',
                      marginTop: '6px',
                      wordBreak: 'break-word'
                    }}>
                      {log.error}
                    </div>
                  )}

                  <div style={{ 
                    fontSize: '12px', 
                    color: '#676879',
                    marginTop: '6px'
                  }}>
                    {formatTimestamp(log.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SyncLogs;







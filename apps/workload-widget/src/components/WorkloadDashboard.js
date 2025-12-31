import React, { useState } from 'react';
import './WorkloadDashboard.css';

// Dashboard component (Conditions 36-44, 66-69)
const WorkloadDashboard = ({ workloadData, threshold, onTaskClick, onSync, loading, theme }) => {
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleRow = (userId) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  };

  const handleTaskClick = (itemId) => {
    // Open item in monday.com (Condition 40, 69)
    onTaskClick(itemId);
  };

  if (loading) {
    return (
      <div className="loading-state" style={{ color: theme?.fontCol || '#323338' }}>
        <div className="spinner"></div>
        <p>Loading workload data...</p>
      </div>
    );
  }

  if (!workloadData || workloadData.length === 0) {
    return (
      <div className="empty-state" style={{ color: theme?.fontCol || '#323338' }}>
        <p>No workload data available. Click "Sync Now" to fetch data.</p>
      </div>
    );
  }

  return (
    <div className="workload-dashboard" style={{ backgroundColor: theme?.bgCol || '#f6f7fb' }}>
      
      {/* Sync Button (Condition 41) */}
      <div className="dashboard-header">
        <h2 style={{ color: theme?.fontCol || '#323338' }}>Team Workload</h2>
        <button className="sync-button" onClick={onSync} disabled={loading}>
          <span className="sync-icon">↻</span>
          Sync Now
        </button>
      </div>

      {/* Person Rows (Condition 36, 37, 66) */}
      <div className="workload-list">
        {workloadData.map(person => {
          const isExpanded = expandedRows.has(person.userId);
          const isOverloaded = person.isOverloaded; // Condition 44, 47, 67

          return (
            <div key={person.userId} className="person-card" style={{
              backgroundColor: theme?.bgCol || '#ffffff',
              borderColor: theme?.fontCol ? `${theme.fontCol}20` : '#e6e9ef'
            }}>
              
              {/* Person Header Row (Conditions 37, 38) */}
              <div 
                className={`person-header ${isOverloaded ? 'overloaded' : ''}`}
                onClick={() => toggleRow(person.userId)}
              >
                <div className="person-info">
                  <div className="person-avatar">
                    {person.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="person-details">
                    <div className="person-name" style={{ color: theme?.fontCol || '#323338' }}>{person.name}</div>
                    <div className="person-stats" style={{ color: theme?.fontCol ? `${theme.fontCol}80` : '#676879' }}>
                      {person.items.length} task{person.items.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
                
                <div className="workload-info">
                  {/* Overload Indicator (Condition 44, 67) */}
                  {isOverloaded && (
                    <span className="overload-badge" title={`Exceeds threshold of ${threshold}`}>
                      ⚠️ Overloaded
                    </span>
                  )}
                  
                  {/* Total Workload (Condition 37) */}
                  <div className="workload-value">
                    <span className="workload-number" style={{ color: theme?.fontCol || '#323338' }}>{person.workload.toFixed(1)}</span>
                    <span className="workload-label" style={{ color: theme?.fontCol ? `${theme.fontCol}80` : '#676879' }}>units</span>
                  </div>
                  
                  <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>
                    ▼
                  </span>
                </div>
              </div>

              {/* Expanded Task List (Conditions 38, 39, 68) */}
              {isExpanded && (
                <div className="task-list" style={{
                  backgroundColor: theme?.bgCol || '#f6f7fb',
                  borderTopColor: theme?.fontCol ? `${theme.fontCol}20` : '#e6e9ef'
                }}>
                  <div className="task-list-header" style={{ color: theme?.fontCol ? `${theme.fontCol}80` : '#676879' }}>
                    <span>Task</span>
                    <span>Effort</span>
                    <span>Date</span>
                  </div>
                  
                  {person.items.map(item => (
                    <div 
                      key={item.itemId} 
                      className="task-item"
                      onClick={() => handleTaskClick(item.itemId)}
                    >
                      <div className="task-name">{item.name}</div>
                      <div className="task-effort">{item.effort.toFixed(1)}</div>
                      <div className="task-date">{item.date || 'No date'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkloadDashboard;

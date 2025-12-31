import React, { useState, useEffect } from 'react';
import { MOCK_COLUMNS } from '../mockData';
import './ConfigModal.css';

// Configuration Modal Component (Conditions 11-19, 56, 57)
const ConfigModal = ({ isOpen, onClose, onSave, monday, initialConfig, useMockData, theme }) => {
  const [boardColumns, setBoardColumns] = useState([]);
  const [config, setConfig] = useState({
    boardId: null,
    dateColumnId: null,
    peopleColumnIds: [],
    effortColumnId: null,
    effortColumnType: null,
    mode: 'split',
    threshold: 40
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && initialConfig) {
      setConfig(initialConfig);
    }
  }, [isOpen, initialConfig]);

  useEffect(() => {
    if (isOpen) {
      loadBoardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const loadBoardData = async () => {
    setLoading(true);
    try {
      // Use mock data if enabled
      if (useMockData) {
        console.log('🎭 ConfigModal: Using mock columns');
        setBoardColumns(MOCK_COLUMNS);
        setConfig(prev => ({ ...prev, boardId: '12345678' }));
        setLoading(false);
        return;
      }

      // Get board context (Condition 11)
      const context = await monday.get('context');
      console.log('Context:', context);
      
      const boardId = context?.data?.boardIds?.[0] || context?.data?.boardId;
      console.log('Board ID:', boardId);
      
      if (!boardId) {
        console.error('No board ID found in context');
        alert('Could not detect board. Please make sure the widget is added to a board.');
        setLoading(false);
        return;
      }
      
      setConfig(prev => ({ ...prev, boardId }));

      // Fetch columns
      const query = `
        query ($boardId: [ID!]) {
          boards(ids: $boardId) {
            columns {
              id
              title
              type
            }
          }
        }
      `;
      
      console.log('Fetching columns for board:', boardId);
      const response = await monday.api(query, { variables: { boardId: [boardId] } });
      console.log('Columns response:', response);
      
      if (response?.data?.boards?.[0]?.columns) {
        setBoardColumns(response.data.boards[0].columns);
      } else {
        console.error('No columns in response');
      }
    } catch (error) {
      console.error('Failed to load board data:', error);
      alert('Error loading board data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter columns by type
  const dateColumns = boardColumns.filter(col => 
    col.type === 'date' || col.type === 'timeline'
  );
  
  const peopleColumns = boardColumns.filter(col => 
    col.type === 'people' || col.type === 'multiple-person'
  );
  
  const effortColumns = boardColumns.filter(col => 
    col.type === 'numeric' || col.type === 'numbers' || col.type === 'timetracking'
  );

  // Validation (Conditions 17, 18)
  const validate = () => {
    const newErrors = {};
    
    if (!config.dateColumnId) {
      newErrors.dateColumn = 'Date/Timeline column is required';
    }
    
    if (!config.peopleColumnIds || config.peopleColumnIds.length === 0) {
      newErrors.peopleColumns = 'At least 1 People column is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      // Set effort column type
      if (config.effortColumnId) {
        const effortCol = boardColumns.find(col => col.id === config.effortColumnId);
        config.effortColumnType = effortCol?.type;
      }
      
      onSave(config);
      onClose();
    }
  };

  const handlePeopleColumnChange = (columnId) => {
    setConfig(prev => {
      const currentIds = prev.peopleColumnIds || [];
      const newIds = currentIds.includes(columnId)
        ? currentIds.filter(id => id !== columnId)
        : [...currentIds, columnId];
      return { ...prev, peopleColumnIds: newIds };
    });
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" onClick={(e) => e.stopPropagation()}>
          <div className="loading-container">Loading configuration...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{
        backgroundColor: theme?.bgCol || '#ffffff',
        color: theme?.fontCol || '#323338'
      }}>
        <div className="modal-header" style={{ borderBottomColor: theme?.fontCol ? `${theme.fontCol}20` : '#e6e9ef' }}>
          <h2 style={{ color: theme?.fontCol || '#323338' }}>Configure Workload Widget</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="config-form">
          
          {/* Date/Timeline Column - Single Select (Condition 12, 18) */}
          <div className="form-group">
            <label className="form-label" style={{ color: theme?.fontCol || '#323338' }}>Date/Timeline Column *</label>
            <select
              className="form-select"
              value={config.dateColumnId || ''}
              onChange={(e) => setConfig(prev => ({ ...prev, dateColumnId: e.target.value }))}
              style={{
                backgroundColor: theme?.bgCol || '#ffffff',
                color: theme?.fontCol || '#323338',
                borderColor: theme?.fontCol ? `${theme.fontCol}30` : '#c5c7d0'
              }}
            >
              <option value="">Select a column</option>
              {dateColumns.map(col => (
                <option key={col.id} value={col.id}>{col.title}</option>
              ))}
            </select>
            {errors.dateColumn && <div className="error-text">{errors.dateColumn}</div>}
          </div>

          {/* People Columns - Multi Select (Condition 13, 17) */}
          <div className="form-group">
            <label className="form-label" style={{ color: theme?.fontCol || '#323338' }}>People Columns * (select multiple)</label>
            <div className="checkbox-group">
              {peopleColumns.map(col => (
                <label key={col.id} className="checkbox-label" style={{ color: theme?.fontCol || '#323338' }}>
                  <input
                    type="checkbox"
                    checked={config.peopleColumnIds?.includes(col.id) || false}
                    onChange={() => handlePeopleColumnChange(col.id)}
                  />
                  <span>{col.title}</span>
                </label>
              ))}
            </div>
            {errors.peopleColumns && <div className="error-text">{errors.peopleColumns}</div>}
          </div>

          {/* Effort Column - Optional Single Select (Condition 14) */}
          <div className="form-group">
            <label className="form-label" style={{ color: theme?.fontCol || '#323338' }}>Effort Column (optional)</label>
            <select
              className="form-select"
              value={config.effortColumnId || ''}
              onChange={(e) => setConfig(prev => ({ ...prev, effortColumnId: e.target.value || null }))}
              style={{
                backgroundColor: theme?.bgCol || '#ffffff',
                color: theme?.fontCol || '#323338',
                borderColor: theme?.fontCol ? `${theme.fontCol}30` : '#c5c7d0'
              }}
            >
              <option value="">Use task count</option>
              {effortColumns.map(col => (
                <option key={col.id} value={col.id}>{col.title} ({col.type})</option>
              ))}
            </select>
            <small className="help-text" style={{ color: theme?.fontCol ? `${theme.fontCol}80` : '#676879' }}>If not set, each task counts as 1 unit</small>
          </div>

          {/* Split vs Sum Mode - Toggle (Condition 15) */}
          <div className="form-group">
            <label className="form-label" style={{ color: theme?.fontCol || '#323338' }}>Distribution Mode *</label>
            <div className="mode-toggle">
              <button
                className={`mode-button ${config.mode === 'split' ? 'active' : ''}`}
                onClick={() => setConfig(prev => ({ ...prev, mode: 'split' }))}
              >
                Split
              </button>
              <button
                className={`mode-button ${config.mode === 'sum' ? 'active' : ''}`}
                onClick={() => setConfig(prev => ({ ...prev, mode: 'sum' }))}
              >
                Sum
              </button>
            </div>
            <small className="help-text" style={{ color: theme?.fontCol ? `${theme.fontCol}80` : '#676879' }}>
              {config.mode === 'split' 
                ? 'Effort divided among assignees (6hrs ÷ 2 people = 3hrs each)'
                : 'Full effort to each assignee (6hrs × 2 people = 6hrs each)'}
            </small>
          </div>

          {/* Alert Threshold - Number Input (Condition 16) */}
          <div className="form-group">
            <label className="form-label" style={{ color: theme?.fontCol || '#323338' }}>Alert Threshold *</label>
            <input
              type="number"
              className="form-input"
              value={config.threshold}
              onChange={(e) => setConfig(prev => ({ ...prev, threshold: parseFloat(e.target.value) || 0 }))}
              min="0"
              step="1"
              style={{
                backgroundColor: theme?.bgCol || '#ffffff',
                color: theme?.fontCol || '#323338',
                borderColor: theme?.fontCol ? `${theme.fontCol}30` : '#c5c7d0'
              }}
            />
            <small className="help-text" style={{ color: theme?.fontCol ? `${theme.fontCol}80` : '#676879' }}>Alert when workload exceeds this value</small>
          </div>

          </div>
        </div>

        <div className="modal-footer" style={{ borderTopColor: theme?.fontCol ? `${theme.fontCol}20` : '#e6e9ef' }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>Save Configuration</button>
        </div>
      </div>
    </div>
  );
};

export default ConfigModal;

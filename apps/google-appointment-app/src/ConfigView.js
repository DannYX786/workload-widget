import React, { useState, useEffect } from 'react';
import mondaySdk from 'monday-sdk-js';
import axios from 'axios';
import './App.css';

const BACKEND_URL = 'https://calsync-a36c94478b4e.herokuapp.com';

const ConfigView = ({ fontCol, bgCol, userid }) => {
  const [step, setStep] = useState(1);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [calendars, setCalendars] = useState([]);
  const [boards, setBoards] = useState([]);
  const [selectedCalendar, setSelectedCalendar] = useState('');
  const [selectedBoard, setSelectedBoard] = useState('');
  const [boardColumns, setBoardColumns] = useState([]);
  const [columnMappings, setColumnMappings] = useState({});
  const [mondayApiToken, setMondayApiToken] = useState('');
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const monday = mondaySdk();

  useEffect(() => {
    checkAuthStatus();
    loadStoredConfig();
  }, []);

  const checkAuthStatus = async () => {
    try {
      console.log('Checking auth status for user:', userid);
      const response = await axios.get(`${BACKEND_URL}/auth/status/${userid}`);
      console.log('Auth status response:', response.data);
      setIsAuthenticated(response.data.authenticated);
      
      // If authenticated, move to next step
      if (response.data.authenticated) {
        setStep(2);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    }
  };

  const loadStoredConfig = async () => {
    try {
      const configRes = await monday.storage.instance.getItem('syncConfig');
      const config = configRes.data?.value ? JSON.parse(configRes.data.value) : null;
      
      if (config) {
        setSelectedCalendar(config.calendarId || '');
        setSelectedBoard(config.boardId || '');
        setColumnMappings(config.columnMappings || {});
        setMondayApiToken(config.mondayApiToken || '');
        setStep(5); // Go to final step if config exists
      }
    } catch (error) {
      console.error('Error loading stored config:', error);
    }
  };

  const handleGoogleAuth = () => {
    const authUrl = `${BACKEND_URL}/auth/google?userId=${userid}`;
    console.log('Opening OAuth URL:', authUrl);
    const popup = window.open(authUrl, 'googleAuth', 'width=500,height=600');
    
    if (!popup) {
      setError('Popup blocked. Please allow popups for this site.');
      return;
    }
    
    // Listen for auth completion
    const messageHandler = (event) => {
      console.log('Received message:', event.data);
      if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
        console.log('OAuth success!');
        setIsAuthenticated(true);
        setStep(2);
        popup.close();
        window.removeEventListener('message', messageHandler);
      } else if (event.data.type === 'GOOGLE_AUTH_ERROR') {
        console.log('OAuth error:', event.data.error);
        setError(event.data.error);
        popup.close();
        window.removeEventListener('message', messageHandler);
      }
    };
    
    window.addEventListener('message', messageHandler);
    
    // Fallback: check if popup is closed manually
    const checkClosed = setInterval(() => {
      if (popup.closed) {
        clearInterval(checkClosed);
        window.removeEventListener('message', messageHandler);
        // Check if user is authenticated
        checkAuthStatus();
      }
    }, 1000);
  };

  const loadCalendars = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BACKEND_URL}/api/calendars/${userid}`);
      setCalendars(response.data.calendars);
      setStep(3);
    } catch (error) {
      setError('Failed to load calendars');
      console.error('Error loading calendars:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadBoards = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BACKEND_URL}/api/boards?mondayApiToken=${mondayApiToken}`);
      setBoards(response.data.boards);
      setStep(4);
    } catch (error) {
      setError('Failed to load boards. Please check your Monday API token.');
      console.error('Error loading boards:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadBoardColumns = async (boardId) => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/boards/${boardId}?mondayApiToken=${mondayApiToken}`);
      setBoardColumns(response.data.board.columns);
    } catch (error) {
      setError('Failed to load board columns');
      console.error('Error loading board columns:', error);
    }
  };

  const saveConfiguration = async () => {
    try {
      setLoading(true);
      const config = {
        calendarId: selectedCalendar,
        boardId: selectedBoard,
        columnMappings,
        mondayApiToken
      };

      // Save to backend
      await axios.post(`${BACKEND_URL}/api/sync-config`, {
        userId: userid,
        config
      });

      // Save to Monday storage
      await monday.storage.instance.setItem('syncConfig', JSON.stringify(config));

      setStep(5);
    } catch (error) {
      setError('Failed to save configuration');
      console.error('Error saving config:', error);
    } finally {
      setLoading(false);
    }
  };

  const startSync = async () => {
    try {
      setLoading(true);
      await axios.post(`${BACKEND_URL}/api/start-sync`, {
        userId: userid,
        mondayApiToken
      });
      
      setError('');
      alert('Sync started successfully!');
    } catch (error) {
      setError('Failed to start sync');
      console.error('Error starting sync:', error);
    } finally {
      setLoading(false);
    }
  };

  const stopSync = async () => {
    try {
      setLoading(true);
      await axios.post(`${BACKEND_URL}/api/stop-sync`, {
        userId: userid
      });
      
      setError('');
      alert('Sync stopped successfully!');
    } catch (error) {
      setError('Failed to stop sync');
      console.error('Error stopping sync:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSyncStatus = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/sync-status/${userid}`);
      setSyncStatus(response.data);
    } catch (error) {
      console.error('Error loading sync status:', error);
    }
  };

  useEffect(() => {
    if (selectedBoard) {
      loadBoardColumns(selectedBoard);
    }
  }, [selectedBoard]);

  useEffect(() => {
    if (step === 5) {
      loadSyncStatus();
    }
  }, [step]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="config-step">
            <h2 style={{ color: fontCol }}>Connect Google Calendar</h2>
            <p style={{ color: fontCol }}>
              First, you need to connect your Google Calendar account to enable appointment syncing.
            </p>
            <button 
              className="btn btn-primary" 
              onClick={handleGoogleAuth}
              disabled={loading}
            >
              {loading ? 'Connecting...' : 'Connect Google Calendar'}
            </button>
            <br />
            <button 
              className="btn btn-secondary" 
              onClick={checkAuthStatus}
              style={{ marginTop: '10px' }}
            >
              Check Auth Status
            </button>
            <br />
            <button 
              className="btn btn-success" 
              onClick={() => setStep(2)}
              style={{ marginTop: '10px' }}
            >
              Skip to Calendar Selection (if already authenticated)
            </button>
          </div>
        );

      case 2:
        return (
          <div className="config-step">
            <h2 style={{ color: fontCol }}>Select Calendar</h2>
            <p style={{ color: fontCol }}>
              Choose which Google Calendar to sync with Monday.com
            </p>
            <button 
              className="btn btn-primary" 
              onClick={loadCalendars}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Load Calendars'}
            </button>
          </div>
        );

      case 3:
        return (
          <div className="config-step">
            <h2 style={{ color: fontCol }}>Select Calendar</h2>
            <p style={{ color: fontCol }}>Choose the calendar to sync:</p>
            <select 
              value={selectedCalendar} 
              onChange={(e) => setSelectedCalendar(e.target.value)}
              style={{ marginBottom: '20px', padding: '10px', width: '100%' }}
            >
              <option value="">Select a calendar</option>
              {calendars.map(cal => (
                <option key={cal.id} value={cal.id}>
                  {cal.summary} {cal.primary && '(Primary)'}
                </option>
              ))}
            </select>
            <button 
              className="btn btn-primary" 
              onClick={() => setStep(4)}
              disabled={!selectedCalendar}
            >
              Next
            </button>
          </div>
        );

      case 4:
        return (
          <div className="config-step">
            <h2 style={{ color: fontCol }}>Monday.com Configuration</h2>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ color: fontCol, display: 'block', marginBottom: '10px' }}>
                Monday API Token:
              </label>
              <input
                type="text"
                value={mondayApiToken}
                onChange={(e) => setMondayApiToken(e.target.value)}
                placeholder="Enter your Monday API token"
                style={{ width: '100%', padding: '10px', marginBottom: '20px' }}
              />
              <button 
                className="btn btn-secondary" 
                onClick={loadBoards}
                disabled={!mondayApiToken || loading}
              >
                {loading ? 'Loading...' : 'Load Boards'}
              </button>
            </div>
            
            {boards.length > 0 && (
              <div>
                <label style={{ color: fontCol, display: 'block', marginBottom: '10px' }}>
                  Select Board:
                </label>
                <select 
                  value={selectedBoard} 
                  onChange={(e) => setSelectedBoard(e.target.value)}
                  style={{ marginBottom: '20px', padding: '10px', width: '100%' }}
                >
                  <option value="">Select a board</option>
                  {boards.map(board => (
                    <option key={board.id} value={board.id}>
                      {board.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {boardColumns.length > 0 && (
              <div>
                <h3 style={{ color: fontCol }}>Column Mapping</h3>
                <p style={{ color: fontCol, fontSize: '14px' }}>
                  Map Google Calendar fields to your Monday.com columns:
                </p>
                
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ color: fontCol, display: 'block', marginBottom: '5px' }}>
                    Event Title:
                  </label>
                  <select 
                    value={columnMappings.eventTitle || ''} 
                    onChange={(e) => setColumnMappings({...columnMappings, eventTitle: e.target.value})}
                    style={{ padding: '5px', width: '100%' }}
                  >
                    <option value="">Select column</option>
                    {boardColumns.map(col => (
                      <option key={col.id} value={col.id}>
                        {col.title} ({col.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <label style={{ color: fontCol, display: 'block', marginBottom: '5px' }}>
                    Start Date/Time:
                  </label>
                  <select 
                    value={columnMappings.eventStart || ''} 
                    onChange={(e) => setColumnMappings({...columnMappings, eventStart: e.target.value})}
                    style={{ padding: '5px', width: '100%' }}
                  >
                    <option value="">Select column</option>
                    {boardColumns.map(col => (
                      <option key={col.id} value={col.id}>
                        {col.title} ({col.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <label style={{ color: fontCol, display: 'block', marginBottom: '5px' }}>
                    Attendee Email:
                  </label>
                  <select 
                    value={columnMappings.attendeeEmail || ''} 
                    onChange={(e) => setColumnMappings({...columnMappings, attendeeEmail: e.target.value})}
                    style={{ padding: '5px', width: '100%' }}
                  >
                    <option value="">Select column</option>
                    {boardColumns.map(col => (
                      <option key={col.id} value={col.id}>
                        {col.title} ({col.type})
                      </option>
                    ))}
                  </select>
                </div>

                <button 
                  className="btn btn-primary" 
                  onClick={saveConfiguration}
                  disabled={!selectedBoard || !columnMappings.eventTitle || !columnMappings.eventStart || loading}
                >
                  {loading ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            )}
          </div>
        );

      case 5:
        return (
          <div className="config-step">
            <h2 style={{ color: fontCol }}>Sync Management</h2>
            
            {syncStatus && (
              <div style={{ marginBottom: '20px' }}>
                <p style={{ color: fontCol }}>
                  <strong>Status:</strong> {syncStatus.isActive ? 'Active' : 'Inactive'}
                </p>
                <p style={{ color: fontCol }}>
                  <strong>Last Sync:</strong> {syncStatus.lastSync || 'Never'}
                </p>
              </div>
            )}

            <div style={{ marginBottom: '20px' }}>
              <button 
                className="btn btn-success" 
                onClick={startSync}
                disabled={loading}
                style={{ marginRight: '10px' }}
              >
                {loading ? 'Starting...' : 'Start Sync'}
              </button>
              <button 
                className="btn btn-danger" 
                onClick={stopSync}
                disabled={loading}
              >
                {loading ? 'Stopping...' : 'Stop Sync'}
              </button>
            </div>

            <div>
              <h3 style={{ color: fontCol }}>Recent Activity</h3>
              {syncStatus?.logs?.length > 0 ? (
                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ccc', padding: '10px' }}>
                  {syncStatus.logs.map((log, index) => (
                    <div key={index} style={{ marginBottom: '5px', fontSize: '12px' }}>
                      <span style={{ color: fontCol }}>
                        {new Date(log.timestamp).toLocaleString()}: {log.action} - {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: fontCol, fontSize: '14px' }}>No activity yet</p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="config-container" style={{ padding: '20px' }}>
      <div className="company">
        <img 
          src={require('./calendar-sync.png')} 
          alt="Google Calendar Sync" 
          style={{ height: "50px", width: "50px", position: "absolute", left: "0px" }} 
        />
        <div className="name">
          <b><span style={{ whiteSpace: "nowrap", height: "19px", color: fontCol }}>
            Google Calendar Appointment Sync
          </span></b>
          <span style={{ height: "16px", textAlign: "left", color: fontCol }}>
            by Satisfaction Drivers
          </span>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ margin: "10px 0" }}>
          {error}
        </div>
      )}

      {renderStep()}

      <div className="details">
        <div className="info">
          <div>
            <h4 style={{ textAlign: "left", height: "36px" }}>Additional Information</h4>
            <p style={{ height: "60px", marginBottom: "16px", marginTop: "16px", textAlign: "left" }}>
              This app automatically syncs Google Calendar appointments to your Monday.com boards in real-time.
            </p>
            <button type="button" className="btn btn-primary" style={{ width: "140px", marginTop: "10px" }}>
              <a href="https://satisfactiondrivers.com" target='_blank' rel="noopener noreferrer">
                Documentation
              </a>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigView;

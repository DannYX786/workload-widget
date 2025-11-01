import React, { useState, useEffect } from 'react';
import AuthenticationSection from './AuthenticationSection';
import CalendarSelector from './CalendarSelector';
import BoardSelector from './BoardSelector';
import ColumnMapper from './ColumnMapper';
import SyncControl from './SyncControl';
import SyncLogs from './SyncLogs';
import StatusIndicator from './StatusIndicator';
import { getSyncConfig, saveSyncConfig, getSyncStatus } from '../services/api';
import mondaySdk from 'monday-sdk-js';

const ConfigurationPanel = ({ userId, fontCol, bgCol }) => {
  const monday = mondaySdk();
  
  // Configuration state
  const [currentStep, setCurrentStep] = useState(1);
  const [authComplete, setAuthComplete] = useState(false);
  const [selectedCalendarId, setSelectedCalendarId] = useState('');
  const [selectedBoardId, setSelectedBoardId] = useState('');
  const [boardColumns, setBoardColumns] = useState([]);
  const [columnMappings, setColumnMappings] = useState({});
  const [mappingValid, setMappingValid] = useState(false);
  const [syncActive, setSyncActive] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null);
  const [refreshLogs, setRefreshLogs] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConfiguration();
    loadSyncStatus();
  }, [userId]);

  useEffect(() => {
    // Save configuration to monday storage whenever it changes
    if (selectedCalendarId || selectedBoardId || Object.keys(columnMappings).length > 0) {
      saveToMondayStorage();
    }
  }, [selectedCalendarId, selectedBoardId, columnMappings]);

  const loadConfiguration = async () => {
    try {
      setLoading(true);
      
      // Try to load from backend first
      const backendConfig = await getSyncConfig(userId);
      if (backendConfig.config) {
        setSelectedCalendarId(backendConfig.config.calendarId || '');
        setSelectedBoardId(backendConfig.config.boardId || '');
        setColumnMappings(backendConfig.config.columnMappings || {});
      } else {
        // Fallback to monday storage
        const storedConfig = await monday.storage.instance.getItem('syncConfig');
        if (storedConfig.data?.value) {
          const config = JSON.parse(storedConfig.data.value);
          setSelectedCalendarId(config.calendarId || '');
          setSelectedBoardId(config.boardId || '');
          setColumnMappings(config.columnMappings || {});
        }
      }
    } catch (error) {
      console.error('Error loading configuration:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSyncStatus = async () => {
    try {
      const status = await getSyncStatus(userId);
      setSyncActive(status.isActive || false);
      setSyncStatus(status);
    } catch (error) {
      console.error('Error loading sync status:', error);
    }
  };

  const saveToMondayStorage = async () => {
    const config = {
      calendarId: selectedCalendarId,
      boardId: selectedBoardId,
      columnMappings: columnMappings
    };
    await monday.storage.instance.setItem('syncConfig', JSON.stringify(config));
  };

  const handleAuthComplete = () => {
    setAuthComplete(true);
    setCurrentStep(2);
  };

  const handleCalendarSelect = (calendarId) => {
    setSelectedCalendarId(calendarId);
    if (calendarId) {
      setCurrentStep(3);
    }
  };

  const handleBoardSelect = (boardId) => {
    setSelectedBoardId(boardId);
    if (boardId) {
      setCurrentStep(4);
    }
  };

  const handleBoardColumnsLoaded = (columns) => {
    setBoardColumns(columns);
  };

  const handleMappingChange = (mappings, isValid) => {
    setColumnMappings(mappings);
    setMappingValid(isValid);
    if (isValid) {
      setCurrentStep(5);
    }
  };

  const handleSaveConfiguration = async () => {
    try {
      const config = {
        calendarId: selectedCalendarId,
        boardId: selectedBoardId,
        columnMappings: columnMappings
      };

      await saveSyncConfig(userId, config);
      monday.execute('notice', {
        message: 'Configuration saved successfully!',
        type: 'success',
        timeout: 3000
      });
    } catch (error) {
      console.error('Error saving configuration:', error);
      monday.execute('notice', {
        message: 'Failed to save configuration',
        type: 'error',
        timeout: 3000
      });
    }
  };

  const handleSyncStatusChange = async (isActive) => {
    setSyncActive(isActive);
    await loadSyncStatus();
    setRefreshLogs(prev => prev + 1);
    
    if (isActive) {
      monday.execute('notice', {
        message: 'Sync started successfully!',
        type: 'success',
        timeout: 3000
      });
    } else {
      monday.execute('notice', {
        message: 'Sync stopped',
        type: 'info',
        timeout: 3000
      });
    }
  };

  const canProceedToNextStep = (step) => {
    switch (step) {
      case 2:
        return authComplete;
      case 3:
        return authComplete && selectedCalendarId;
      case 4:
        return authComplete && selectedCalendarId && selectedBoardId;
      case 5:
        return authComplete && selectedCalendarId && selectedBoardId && mappingValid;
      default:
        return false;
    }
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '40px', 
        textAlign: 'center',
        backgroundColor: bgCol,
        color: fontCol
      }}>
        <i className="fas fa-spinner fa-spin fa-2x" />
        <div style={{ marginTop: '16px' }}>Loading configuration...</div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '24px',
      backgroundColor: bgCol,
      color: fontCol,
      minHeight: '100vh'
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: 'bold', 
            marginBottom: '8px',
            color: fontCol
          }}>
            <i className="fas fa-calendar-plus" /> CalSync Configuration
          </h1>
          <p style={{ color: fontCol, opacity: 0.8 }}>
            Sync Google Calendar appointments to your monday.com board automatically
          </p>
        </div>

        {/* Status Indicator */}
        {syncStatus && (
          <StatusIndicator
            status={syncActive ? 'connected' : 'disconnected'}
            lastSync={syncStatus.lastSync}
            stats={{
              success: syncStatus.logs?.filter(l => l.status === 'success').length || 0,
              errors: syncStatus.logs?.filter(l => l.status === 'error').length || 0
            }}
          />
        )}

        {/* Progress Steps */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          marginBottom: '32px',
          gap: '8px'
        }}>
          {[1, 2, 3, 4, 5].map(step => (
            <div
              key={step}
              style={{
                flex: 1,
                height: '4px',
                backgroundColor: currentStep >= step ? '#0073ea' : '#d0d4e4',
                borderRadius: '2px',
                transition: 'background-color 0.3s'
              }}
            />
          ))}
        </div>

        {/* Configuration Steps */}
        <AuthenticationSection
          userId={userId}
          onAuthComplete={handleAuthComplete}
        />

        {canProceedToNextStep(2) && (
          <CalendarSelector
            userId={userId}
            onCalendarSelect={handleCalendarSelect}
            selectedCalendarId={selectedCalendarId}
          />
        )}

        {canProceedToNextStep(3) && (
          <BoardSelector
            userId={userId}
            onBoardSelect={handleBoardSelect}
            selectedBoardId={selectedBoardId}
            onBoardColumnsLoaded={handleBoardColumnsLoaded}
          />
        )}

        {canProceedToNextStep(4) && boardColumns.length > 0 && (
          <ColumnMapper
            boardColumns={boardColumns}
            onMappingChange={handleMappingChange}
            initialMapping={columnMappings}
          />
        )}

        {canProceedToNextStep(5) && (
          <>
            <div style={{ marginBottom: '16px', textAlign: 'center' }}>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleSaveConfiguration}
                style={{ minWidth: '200px' }}
              >
                <i className="fas fa-save" /> Save Configuration
              </button>
            </div>

            <SyncControl
              userId={userId}
              isActive={syncActive}
              webhookExpiration={syncStatus?.webhookExpiration}
              onSyncStatusChange={handleSyncStatusChange}
            />
          </>
        )}

        {/* Sync Logs */}
        {syncStatus && syncStatus.logs && syncStatus.logs.length > 0 && (
          <SyncLogs
            userId={userId}
            refreshTrigger={refreshLogs}
          />
        )}
      </div>
    </div>
  );
};

export default ConfigurationPanel;







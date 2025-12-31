import React, { useState, useEffect } from 'react';
import mondaySdk from 'monday-sdk-js';
import ConfigModal from './components/ConfigModal-vibe';
import WorkloadDashboard from './components/WorkloadDashboard-vibe';
import { storageService } from './services/storageService';
import { dataService } from './services/dataService';
import { workloadCalculator } from './services/workloadCalculator';
import { USE_MOCK_DATA, MOCK_CONFIG, MOCK_ITEMS } from './mockData';
import './App.css';

// Main App Component (Conditions 5, 6, 7, 8, 42, 43, 55-70)
const App = () => {
  const [monday] = useState(() => {
    const sdk = mondaySdk();
    sdk.setApiVersion("2023-10");
    return sdk;
  });

  const [config, setConfig] = useState(null);
  const [workloadData, setWorkloadData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [theme, setTheme] = useState({ bgCol: '#ffffff', fontCol: '#323338' });

  // Initialize app and load configuration (Condition 57)
  useEffect(() => {
    initializeApp();
    setupThemeListener();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeApp = async () => {
    setLoading(true);
    try {
      // Use mock data if configured (change USE_MOCK_DATA in mockData.js)
      if (USE_MOCK_DATA) {
        console.log('🎭 MOCK MODE ENABLED - Using test data (DP, Alice, FT)');
        setConfig(MOCK_CONFIG);
        await fetchAndCalculateWorkload(MOCK_CONFIG);
        setLoading(false);
        return;
      }

      // Load saved configuration (Condition 57)
      const savedConfig = await storageService.loadConfig(monday);
      
      if (savedConfig) {
        setConfig(savedConfig);
        // Auto-fetch data if config exists
        await fetchAndCalculateWorkload(savedConfig);
      } else {
        // No configuration - show modal (Condition 19)
        setShowConfigModal(true);
      }
    } catch (err) {
      console.error('Failed to initialize app:', err);
      setError('Failed to load configuration');
    } finally {
      setLoading(false);
    }
  };

  const setupThemeListener = () => {
    // Check if running locally
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isLocal) {
      // Local development - default to dark theme for testing
      console.log('🎨 Running in local mode - using dark theme');
      updateTheme('dark');
      return;
    }

    // Production: Listen to monday.com theme changes
    monday.get('context').then(res => {
      console.log('📦 Monday context received:', res.data);
      const themeName = res.data?.theme;
      console.log('🎨 Initial theme from monday.com:', themeName);
      updateTheme(themeName);
    }).catch(err => {
      console.error('❌ Error fetching context:', err);
      updateTheme('dark'); // Fallback to dark
    });

    monday.listen('context', res => {
      const themeName = res.data?.theme;
      console.log('🔄 Theme changed in monday.com:', themeName);
      updateTheme(themeName);
    });
  };

  const updateTheme = (themeName) => {
    console.log('🎨 Theme received from monday.com:', themeName);
    
    const themes = {
      light: { bgCol: '#ffffff', fontCol: '#323338' },        // monday's Light theme
      dark: { bgCol: '#181b34', fontCol: '#ffffff' },         // monday's Dark theme  
      night: { bgCol: '#111111', fontCol: '#ffffff' },        // monday's Night theme (maps to our black)
      black: { bgCol: '#111111', fontCol: '#ffffff' },        // Fallback for black (same as night)
      'system-default': { bgCol: '#181b34', fontCol: '#ffffff' } // System Default → use Dark
    };
    
    const selectedTheme = themes[themeName] || themes.dark; // Default to dark if unknown
    console.log('✅ Applied theme:', themeName, '→', selectedTheme);
    setTheme(selectedTheme);
  };

  // Save configuration and fetch data (Conditions 7, 56, 57)
  const handleSaveConfig = async (newConfig) => {
    try {
      // Save to Storage API (Condition 7)
      await storageService.saveConfig(monday, newConfig);
      setConfig(newConfig);
      
      // Fetch data immediately after saving config
      await fetchAndCalculateWorkload(newConfig);
    } catch (err) {
      console.error('Failed to save configuration:', err);
      setError('Failed to save configuration');
    }
  };

  // Main data fetching and calculation function (Conditions 41, 58-65, 70)
  const fetchAndCalculateWorkload = async (configToUse = config) => {
    if (!configToUse) return;

    setLoading(true);
    setError(null);

    try {
      let items;

      // Use mock data if configured
      if (USE_MOCK_DATA) {
        console.log('📊 Using mock items:', MOCK_ITEMS.length, 'tasks');
        items = MOCK_ITEMS;
      } else {
        // Collect all column IDs needed (Condition 58)
        const columnIds = [
          configToUse.dateColumnId,
          ...configToUse.peopleColumnIds,
          ...(configToUse.effortColumnId ? [configToUse.effortColumnId] : [])
        ];

        // Fetch all items with pagination (Conditions 26, 27, 58)
        items = await dataService.fetchAllItems(
          monday,
          configToUse.boardId,
          columnIds
        );
      }

      // Calculate workload (Conditions 59-64)
      const rawWorkloadData = workloadCalculator.calculateWorkload(items, configToUse);

      // Fetch user details to replace IDs with names
      if (!USE_MOCK_DATA && rawWorkloadData.length > 0) {
        console.log('👥 Fetching user details for', rawWorkloadData.length, 'people');
        const userIds = rawWorkloadData.map(person => person.userId);
        const users = await dataService.fetchUsers(monday, userIds);
        
        // Create a map of userId -> user details
        const userMap = new Map(users.map(user => [user.id.toString(), user]));
        
        // Update workload data with user names and photos
        rawWorkloadData.forEach(person => {
          const user = userMap.get(person.userId.toString());
          if (user) {
            person.name = user.name;
            person.photo = user.photo_thumb;
            console.log(`✅ Updated user ${person.userId} -> ${user.name}`);
          } else {
            console.log(`⚠️ User ${person.userId} not found in user details`);
          }
        });
      }

      // Apply threshold to determine overload status (Condition 65)
      const workloadWithThreshold = workloadCalculator.applyThreshold(
        rawWorkloadData,
        configToUse.threshold
      );

      setWorkloadData(workloadWithThreshold);
    } catch (err) {
      console.error('Failed to fetch workload data:', err);
      setError('Failed to fetch workload data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Manual sync handler (Condition 41, 70)
  const handleSync = () => {
    fetchAndCalculateWorkload();
  };

  // Open item in monday.com (Condition 40, 69)
  const handleTaskClick = (itemId) => {
    monday.execute('openItemCard', { itemId });
  };

  // Open settings modal
  const handleOpenSettings = () => {
    setShowConfigModal(true);
  };

  return (
    <div className="app-container" style={{ backgroundColor: theme.bgCol, color: theme.fontCol }}>
      
      {/* Configuration Modal (Conditions 11-19, 56, 57) */}
      <ConfigModal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        onSave={handleSaveConfig}
        monday={monday}
        initialConfig={config}
        useMockData={USE_MOCK_DATA}
        theme={theme}
      />

      {/* No Configuration State (Condition 19) */}
      {!config && !showConfigModal && !loading && (
        <div className="placeholder-state">
          <div className="placeholder-content">
            <h2>Welcome to Workload Widget</h2>
            <p>Configure the widget to see team workload across multiple people columns</p>
            <button className="config-button" onClick={handleOpenSettings}>
              Configure Widget
            </button>
          </div>
        </div>
      )}

      {/* Error State (Condition 43) */}
      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Main Dashboard (Conditions 36-44, 66-70) */}
      {config && (
        <>
          <div className="app-header">
            <h1>Workload Widget</h1>
            <button className="settings-button" onClick={handleOpenSettings}>
              ⚙️ Settings
            </button>
          </div>
          
          <WorkloadDashboard
            workloadData={workloadData}
            threshold={config.threshold}
            onTaskClick={handleTaskClick}
            onSync={handleSync}
            loading={loading}
            theme={theme}
          />
        </>
      )}
    </div>
  );
};

export default App;

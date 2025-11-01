import React, { useState, useEffect } from 'react';
import ViewPage from './viewPage';
import ConfigurationPanel from './components/ConfigurationPanel';
import mondaySdk from 'monday-sdk-js';
import './App.css';

const App = () => {
  const [fontCol, setFontCol] = useState('#323338');
  const [bgCol, setBgCol] = useState('#ffffff');
  const [isViewOnly, setIsViewOnly] = useState(false);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const monday = mondaySdk();
  monday.setApiVersion("2023-10");

  const updateTheme = (theme) => {
    if (theme === "light") {
      setBgCol("#ffffff");
      setFontCol("#323338");
    } else if (theme === "dark") {
      setBgCol("#181b34");
      setFontCol("#ffffff");
    } else if (theme === "black") {
      setBgCol("#111111");
      setFontCol("#ffffff");
    }
  };

  useEffect(() => {
    // Fetch initial context
    monday.get('context').then(res => {
      console.log('Monday context:', res.data);

      // Check if user is view-only
      const viewOnly = res.data?.user?.isViewOnly;
      setIsViewOnly(viewOnly);
      console.log("The isViewOnly parameter is set to ", viewOnly);

      // Get user ID
      const userIdFromContext = res.data?.user?.id;
      if (userIdFromContext) {
        setUserId(userIdFromContext.toString());
        console.log("User ID:", userIdFromContext);
      }

      // Get theme
      const col = res.data['theme'];
      console.log("Initial theme: ", col);
      updateTheme(col);

      setLoading(false);
    }).catch(err => {
      console.error("Error fetching context: ", err);
      setLoading(false);
    });

    // Listen for theme changes
    const unsubscribe = monday.listen('context', res => {
      const updatedTheme = res.data['theme'];
      console.log("Updated theme: ", updatedTheme);
      updateTheme(updatedTheme);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{ 
        backgroundColor: bgCol, 
        color: fontCol,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center' }}>
          <i className="fas fa-spinner fa-spin fa-3x" />
          <div style={{ marginTop: '16px', fontSize: '18px' }}>
            Loading CalSync...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: bgCol, minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ 
        padding: '16px 24px',
        borderBottom: `1px solid ${fontCol}22`,
        backgroundColor: bgCol
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img 
            src="/calendar-icon.png" 
            alt="CalSync Logo" 
            style={{ height: '40px', width: '40px' }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div>
            <div style={{ 
              fontSize: '18px', 
              fontWeight: 'bold', 
              color: fontCol 
            }}>
              CalSync - Appointments to monday.com
            </div>
            <div style={{ 
              fontSize: '12px', 
              color: fontCol, 
              opacity: 0.7 
            }}>
              by Satisfaction Drivers
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {isViewOnly ? (
        <ViewPage fontCol={fontCol} bgCol={bgCol} />
      ) : userId ? (
        <ConfigurationPanel 
          userId={userId}
          fontCol={fontCol}
          bgCol={bgCol}
        />
      ) : (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center',
          color: fontCol
        }}>
          <i className="fas fa-exclamation-triangle fa-2x" style={{ marginBottom: '16px' }} />
          <div>Unable to get user information. Please reload the app.</div>
        </div>
      )}
    </div>
  );
};

export default App;







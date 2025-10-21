import React, { useState, useEffect } from 'react';
import ViewPage from './viewPage';
import ConfigView from './ConfigView';
import DashboardWidget from './DashboardWidget';
import mondaySdk from 'monday-sdk-js';
import logo from './calendar-sync.png';

const App = () => {
  const [fontCol, setFontCol] = useState('#ffffff');
  const [bgCol, setBgCol] = useState('#181b34');
  const [view, setView] = useState(false);
  const [userid, setUserid] = useState(null);
  const [cookielist, setCookielist] = useState(null);
  const [context, setContext] = useState(null);
  const monday = mondaySdk();

  monday.setApiVersion("2023-10");

  const updateTheme = (theme) => {
    if (theme === "light") {
      setBgCol("#ffffff");
      setFontCol("#000000");
    } else if (theme === "dark") {
      setBgCol("#181b34");
      setFontCol("#ffffff");
    } else if (theme === "black") {
      setBgCol("#111111");
      setFontCol("#ffffff");
    }
  };

  useEffect(() => {
    const isLocal = window.location.hostname === 'localhost';

    if (isLocal) {
      // Local testing fallback
      console.warn("⚠️ Running in local mode - using fallback values.");
      setUserid(23);
      setCookielist([23]);
      setView(false);
      setContext('boardView');
      updateTheme("dark");
      return;
    }

    // Get cookie consent list
    monday.storage.getItem('cookieConsentList').then((storageRes) => {
      const rawValue = storageRes.data?.value;
      const parsedValue = JSON.parse(rawValue || '[]');
      setCookielist(Array.isArray(parsedValue) ? parsedValue : Object.values(parsedValue || {}));
    });

    // Get context
    monday.get('context').then(res => {
      const id1 = res.data?.user?.id;
      setUserid(id1);
      console.log("The userid is set to:", id1);

      const isViewOnly = res.data?.user?.isViewOnly;
      setView(isViewOnly);
      console.log("The isviewOnly parameter is set to ", isViewOnly);

      const col = res.data['theme'];
      console.log("Initial theme: ", col);
      updateTheme(col);

      // Determine context (boardView or dashboardWidget)
      const appContext = res.data?.app?.context;
      setContext(appContext);
      console.log("App context: ", appContext);

    }).catch(err => {
      console.error("Error fetching context: ", err);
    });

    // Listen for context changes
    const unsubscribe = monday.listen('context', res => {
      const updatedTheme = res.data['theme'];
      console.log("Updated theme: ", updatedTheme);
      updateTheme(updatedTheme);
    });

    return () => unsubscribe();
  }, []);

  // Cookie consent handling
  const handleAccept = () => {
    if (userid === null) return;

    const rawValue = cookielist || [];
    if (!cookielist.includes(userid)) {
      const updatedList = [...rawValue, userid];
      setCookielist(updatedList);
      monday.storage.setItem("cookieConsentList", JSON.stringify(updatedList)).then(() => {
        console.log("✅ Updated Cookie Consent List:", updatedList);
      });
    }
  };

  // Render based on context and permissions
  if (view) {
    return <ViewPage fontCol={fontCol} bgCol={bgCol} />;
  }

  if (!userid || !Array.isArray(cookielist)) {
    return (
      <div className="Container" style={{ backgroundColor: bgCol }}>
        <div className="cookie-overlay">
          <div className="cookie-content">
            <h1>Cookie Consent</h1>
            <p>We use cookies to enhance your user experience. By using our app, you agree to our use of cookies.</p>
            <p><a href="https://policies.google.com/privacy">Learn more.</a></p>
            <button className="accept-button" onClick={handleAccept}>
              Accept Cookies
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Determine which component to render based on context
  const renderComponent = () => {
    if (context === 'dashboardWidget') {
      return <DashboardWidget fontCol={fontCol} bgCol={bgCol} userid={userid} />;
    } else {
      // Default to board view for configuration
      return <ConfigView fontCol={fontCol} bgCol={bgCol} userid={userid} />;
    }
  };

  return (
    <div className="Container" style={{ backgroundColor: bgCol }}>
      {renderComponent()}
    </div>
  );
};

export default App;

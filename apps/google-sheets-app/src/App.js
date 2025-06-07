import React, { useState, useEffect } from 'react';
import ViewPage from './viewPage';
import mondaySdk from 'monday-sdk-js';
import { Header } from "@npm-workspace-demo/components"
// import { Header } from "/packages/components/src/index.js"
import logo from './sheet.png';
const App = () => {
  const [url, setUrl] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [fontCol, setFontCol] = useState('#ffffff');
  const [bgCol, setBgCol] = useState('#181b34');
  const [view, setView] = useState(false);
  const [userid,setuserid]=useState();
  const [cookielist, setcookielist] = useState(null);
  const monday = mondaySdk();

  monday.setApiVersion("2023-10");
  //   monday.get('sessionToken')
  // .then((token) => { 
  //   // send token to backend
  //   // On backend, call jwt.verify(token.data, 'MY_CLIENT_SECRET') 
  // });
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
    // Fetch initial context

    const isLocal = window.location.hostname === 'localhost';

    if (isLocal) {
      // Local testing fallback
      console.warn("⚠️ Running in local mode - using fallback values.");
      setuserid(23);
      setcookielist([23]);
      setView(false);
      updateTheme("dark"); 
      return; 
    }

    monday.storage.getItem('cookieConsentList').then((storageRes) => {
      var rawValue = storageRes.data?.value;
      var parsedvalue = JSON.parse(rawValue)
      setcookielist(Array.isArray(parsedvalue) ? parsedvalue : Object.values(parsedvalue || {}));

      console.log("The response for cookieconsentlist is", parsedvalue);
      // console.log("The data type is",typeof(rawValue));
    });

    monday.get('context').then(res => {

      const id1 = res.data?.user?.id;
      setuserid(id1);
      console.log("The userid is set to:", id1);

      const isViewOnly = res.data?.user?.isViewOnly;
      setView(isViewOnly);
      console.log("The isviewOnly parameter is set to ", isViewOnly);

      const col = res.data['theme'];
      console.log("Initial theme: ", col);
      updateTheme(col);

    }).catch(err => {
      console.error("Error fetching context: ", err);
    });
    const unsubscribe = monday.listen('context', res => {
      const updatedTheme = res.data['theme'];
      console.log("Updated theme: ", updatedTheme);
      updateTheme(updatedTheme);
    });
    return () => unsubscribe();
  }, []);



  // var isViewOnly = false;
  var defaulturl = 'https://www.loom.com/share/e3c820de221b4d7c8551e4783910d5f4';
  var matchingSequence = /\/d\/([a-zA-Z0-9-_]+)/;
  var ifEditing = true;

  var appName = 'Google Sheet for monday.com';
  var dashUrl = 'Google Sheet';
  var docLink = "https://satisfactiondrivers.com/google-sheet-documentation";
  var decodePart1 = 'https://docs.google.com/spreadsheets/d/';
  var decodePart2 = '/preview';
  var cookiepolicy='https://policies.google.com/privacy'

  const handleInputChange = (event) => {
    setInputUrl(event.target.value);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setUrl(inputUrl);
  };

  return (
    <>
      
      <div className="Container" style={{ backgroundColor: bgCol }}>
        {view ? (
          <ViewPage fontCol={fontCol} bgCol={bgCol} />
        ) : userid &&  Array.isArray(cookielist) && (
          <Header fontCol={fontCol} bgCol={bgCol} defaulturl={defaulturl} matchingSequence={matchingSequence}
           ifEditing={ifEditing} logo={logo} appName={appName} 
          dashUrl={dashUrl} docLink={docLink} decodePart1={decodePart1} decodePart2={decodePart2} cookiepolicy={cookiepolicy} userid={userid} cookielist={cookielist} />
        )}



      </div>

    </>
  );
};


export default App;



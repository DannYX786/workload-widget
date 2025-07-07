import React, { useState, useEffect } from 'react';
import ViewPage from './viewPage';
import mondaySdk from 'monday-sdk-js';
import { Header } from "@npm-workspace-demo/components"
// import { Header } from "/packages/components/src/index.js"
import logo from './calendly.png';
const App = () => {
  const [url, setUrl] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [fontCol, setFontCol] = useState('#ffffff');
  const [bgCol, setBgCol] = useState('#181b34');
  const [view, setView] = useState(false);
 
   const[userid,setuserid]=useState(null);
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

    // Fetch initial context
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
  var defaulturl = 'https://www.loom.com/share/0a2062def3634911bf5703b067b7be01?sid=45f904d9-5068-4af5-aae0-477d38e1bba2';
  var matchingSequence =/calendly\.com\/([a-zA-Z0-9_-]+)/;
  var ifEditing = false;

  var appName = 'Calendly Embed for monday.com';
  var dashUrl = 'Calendly';
  var docLink = "https://satisfactiondrivers.com/calendly-documentation";
  var decodePart1 = 'https://calendly.com/'
  var decodePart2 =null;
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
        ) : userid && Array.isArray(cookielist) && (
          <Header fontCol={fontCol} bgCol={bgCol} defaulturl={defaulturl} matchingSequence={matchingSequence}
            ifEditing={ifEditing} logo={logo} appName={appName}
            dashUrl={dashUrl} docLink={docLink} decodePart1={decodePart1} decodePart2={decodePart2} cookiepolicy={cookiepolicy} userid={userid} cookielist={cookielist} />
        )}




      </div>

    </>
  );
};


export default App;



import React, { useState, useEffect, useRef } from 'react';
import './Header.css';
import mondaySdk from 'monday-sdk-js';
import Dropdown from 'react-bootstrap/Dropdown';



const Header = ({ fontCol, bgCol, defaulturl, matchingSequence, ifEditing, logo, appName, dashUrl, docLink, decodePart1, decodePart2, cookiepolicy, userid, cookielist }) => {

  const monday = mondaySdk();
  monday.setApiVersion("2023-10");

  const matchingSequence2 = /(?:loom\.com\/share\/|loom\.com\/embed\/)([a-zA-Z0-9]+)/;
  let defaultUrl;
  defaultUrl = defaulturl;
  const id = defaultUrl?.match(matchingSequence2)?.[1];
  const defUrl = defaulturl;

  const [url, setUrl] = useState('');
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(400);
  const [embedUrl, setEmbedUrl] = useState(defUrl);
  const [showWarning, setShowWarning] = useState(false);
  const [showWarning2, setShowWarning2] = useState(false);
  const [showdimensionWarning, setShowdimWarning] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [show, setShow] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isValidUrl, setIsValidUrl] = useState(false);
  const iframeRef = useRef(null);
  const timeoutRef = useRef(null);
  const [storedurl, setStoredUrl] = useState(defUrl);
  const [storedheight, setStoredHeight] = useState("");
  const [storedwidth, setStoredWidth] = useState("");
  const [storedshow, setStoredShow] = useState("");
  const [storedsubmitted, setStoredSubmitted] = useState("");
  const [storedshowEdit, setStoredShowEdit] = useState("");
  const [storedisEditing, setStoredisEditing] = useState(false);
  const [cookieConsent, setCookieConsent] = useState(false); // Initially null to indicate not yet checked
  const [loading, setLoading] = useState(true);
  const [isConsentFetched, setIsConsentFetched] = useState(false);
  const [app, setApp] = useState("");
  const [selectedOption, setSelectedOption] = useState("f");
  const [chkinput, setChkinput] = useState(false);
  const [chkadmin, setChkadmin] = useState("false");
 

  var iscanva = false;
  var isadmin = false;

  if (dashUrl == 'Canva') {
  var  iscanva = true;
  }

var isApps=false;
    if (dashUrl == 'Google Apps') {

     var isApps=true;
      const decodePart1Array = ['https://calendar.google.com/calendar/embed?src=', 'https://docs.google.com/document/d/', 'https://docs.google.com/forms/d/e/', 'https://docs.google.com/spreadsheets/d/', 'https://docs.google.com/presentation/d/', ''];
      const decodePart2Array = [null, '/preview', '/viewform?embedded=true', '/preview', '/embed?start=false&loop=false&delayms=3000', ''];
      const matchingSequenceArray = [/(?:calendar\.google\.com\/calendar\/(?:u\/\d+\/)?embed\?src=)([^&]+)/, /\/d\/([a-zA-Z0-9_-]+)/, /\/d\/e\/([^\/]+)/, /\/d\/([a-zA-Z0-9-_]+)/, /\/d\/(.+?)\//, matchingSequence2];
      const ifEditingArray = [false, true, false, true, true, false]
      const dashUrlArray = ['Google Calendar', 'Google docs', 'Google Forms', 'Google sheets', 'Google Slides', '']
      const defaulturlArray = [' https://www.loom.com/share/a459fd6a5f4a44658c05db74031c0393?sid=d5365e77-002a-4bc9-8813-9cad871fa7c1', 'https://www.loom.com/share/6498b98ac5f0420d81bfdc223f70a607?sid=2f14a612-b0e6-4e4c-bec0-1a814e0457e2', 'https://www.loom.com/share/de6cfdfa850d41fc939241cf4cb0a243?sid=30edb307-8adb-49f5-b289-28dbdd3eb049', 'https://www.loom.com/share/e3c820de221b4d7c8551e4783910d5f4', 'https://www.loom.com/share/bd8ddab292fa4dae9fbffb8e3672c370?sid=0e7d5d9e-0931-4335-974b-d37a068233c2', 'https://www.loom.com/share/21f9c9c8938645ca8ff6d65f266c69f8?sid=08cb552c-ec9c-48c1-aa48-6f5282ae6599'];

      // Derived values based on selected option index

      const selectedIndex = ["a", "b", "c", "d", "e", "f"].indexOf(selectedOption);
      
       var decodePart1 = decodePart1Array[selectedIndex];
       var decodePart2 = decodePart2Array[selectedIndex];
       var matchingSequence = matchingSequenceArray[selectedIndex];
       var ifEditing = ifEditingArray[selectedIndex];
       var dashUrl = dashUrlArray[selectedIndex];
      if (selectedOption !== -1) {
        defaultUrl = defaulturlArray[selectedIndex];
      }
      else {
        defaultUrl = 'https://www.loom.com/share/bd8ddab292fa4dae9fbffb8e3672c370?sid=0e7d5d9e-0931-4335-974b-d37a068233c2';
        matchingSequence = matchingSequence2;
      }
    }


  // Load the stored cookie consent value when the app loads
  // Load the stored cookie consent value when the app loads
  useEffect(() => {
    if (isApps) {
      console.log("checking for admins");
      monday.get('context').then(res => {
        isadmin = res.data?.user?.isAdmin;
        setChkadmin(isadmin);
        console.log("The isAdmin parameter for user is: ", isadmin);
        if (isadmin) {
          console.log("The user is an Admin/Owner ");
        }
        else {
          console.log("The user is not an Admin/Owner");
        }
      }).catch(err => {
        console.error("Error fetching context: ", err);
      });

    }
    console.log("Accepted user ids:", cookielist);
    if (Array.isArray(cookielist) && cookielist.includes(userid)) {
      setCookieConsent(true);
      console.log("The cookieConsent is true for userid:", userid);

    }
    setIsConsentFetched(true);

  }, []);




  const appLabel = (value) => {
    switch (value) {
      case "a": return "Google Calendar";
      case "b": return "Google Docs";
      case "c": return "Google Forms";
      case "d": return "Google Sheets";
      case "e": return "Google Slides";
      case "f":
      default: return "Select an Option";

    }
  };



  const handleAppChange = (value) => {
    setSelectedOption(value);
    monday.storage.instance.setItem("selectedOption", value);
    setApp(value); // This assigns the selected option name to `url`
    console.log(value);
    console.log(decodePart1);
  };

  const handleAccept = () => {
    if (userid === null) return;


    var rawValue = cookielist
    if (!cookielist.includes(userid)) {
      rawValue.push(userid)
      setCookieConsent(true);
      console.log("The cookieConsent is true for userid:", userid);

    }

    // Save as stringified array
    monday.storage.setItem("cookieConsentList", JSON.stringify(rawValue)).then(() => {
      console.log("✅ Updated Cookie Consent List:", rawValue);
      setCookieConsent(true);
    });

  };






  useEffect(() => {
    setShowWarning(false);
    setShowdimWarning(false);
  }, [embedUrl]);
  useEffect(() => {
    monday.storage.instance.getItem('url').then(res => {
      const value = res.data?.value;
      console.log("The url stored is:", value);
      setStoredUrl(value ?? ''); // Provide a default value if undefined
    });

    monday.storage.instance.getItem('selectedOption').then(res => {
      const value = res.data?.value;
      console.log("The selectedOption stored is:", value);
      setSelectedOption(value ?? "f");
      setApp(value ?? "f");  // Provide a default value if undefined
    });

    monday.storage.instance.getItem('height').then(res => {
      const value = res.data?.value;
      console.log("The height stored is:", value);
      setStoredHeight(value ?? 0); // Provide a sensible default, e.g., 0 for numbers
    });

    monday.storage.instance.getItem('width').then(res => {
      const value = res.data?.value;
      console.log("The width stored is:", value);
      setStoredWidth(value ?? 0);
    });

    monday.storage.instance.getItem('show').then(res => {
      const value = res.data?.value;
      console.log(value);
      setStoredShow(value ?? false); // Provide default, e.g., false for booleans
    });


    monday.storage.instance.getItem('submitted').then(res => {
      const value = res.data?.value;
      console.log(value);
      setStoredSubmitted(value ?? false);
    });

    monday.storage.instance.getItem('showEdit').then(res => {
      const value = res.data?.value;
      console.log(value);
      setStoredShowEdit(value ?? false);
    });
    if (ifEditing) {
      monday.storage.instance.getItem('isEditing').then(res => {
        const value = res.data?.value;
        console.log(value);
        setStoredisEditing(value ?? false);
      });
    }
    monday.execute('valueCreatedForUser');  // Value-created event when loading saved state
  }, []);




  useEffect(() => {
    if (storedurl !== '' && storedurl !== defUrl) {
      setUrl(storedurl);
      const loomIdMatch = storedurl?.match(matchingSequence);

      if (loomIdMatch && (loomIdMatch[1] || loomIdMatch[2])) {
        if (iscanva && loomIdMatch[2] && loomIdMatch[1]) {
          const embedId = loomIdMatch[2];
          setEmbedUrl(`https://www.canva.com/design/${loomIdMatch[1]}/${embedId}/view?embed`);
        }
        else {
          const id = loomIdMatch[1] || loomIdMatch[2];
          setEmbedUrl(`${decodePart1}${id}${decodePart2 ?? ''}`);
        }
        setShowWarning(false);
      } else {
        setShowWarning(true);

        const loomIdMatch = defaultUrl?.match(matchingSequence2);
        if (loomIdMatch && (loomIdMatch[1] || loomIdMatch[2])) {

          setEmbedUrl(`https://www.loom.com/embed/${loomIdMatch[1]}?autoplay=false`);

        } else {
          setShowWarning(true);
          setEmbedUrl(defUrl);
        }
      }

      monday.execute('valueCreatedForUser');  // Value-created event when URL is successfully set

    }
    else {
      setUrl(defaultUrl);
      const loomIdMatch = defaultUrl?.match(matchingSequence2);
      if (loomIdMatch && (loomIdMatch[1] || loomIdMatch[2])) {

        setEmbedUrl(`https://www.loom.com/embed/${loomIdMatch[1]}?autoplay=false`);
        setShowWarning(false);
      } else {
        setShowWarning(true);
        setEmbedUrl(defUrl);
      }
    }
  }, [storedurl, app]);

  useEffect(() => {
    if (storedheight) {
      setHeight(parseInt(storedheight, 10));
    }
  }, [storedheight]);

  useEffect(() => {
    if (storedwidth) {
      setWidth(parseInt(storedwidth, 10));
    }
  }, [storedwidth]);

  useEffect(() => {
    if (storedshow) {
      setShow(storedshow);
    }
  }, [storedshow]);

  useEffect(() => {
    if (storedsubmitted) {
      setSubmitted(storedsubmitted);
      monday.execute('valueCreatedForUser');  // Value-created event when content is submitted
    }
  }
    , [storedsubmitted]);

  useEffect(() => {
    if (storedshowEdit) {
      setShowEdit(storedshowEdit);
      monday.execute('valueCreatedForUser');  // Value-created event when edit mode is accessed
    }
  }, [storedshowEdit]);

  useEffect(() => {
    if (storedisEditing) {
      setIsEditing(storedisEditing);
      if (storedisEditing) {
        const loomIdMatch = url?.match(matchingSequence);
        if (loomIdMatch && (loomIdMatch[1] || loomIdMatch[2])) {
          if (iscanva && loomIdMatch[2]) {
            const embedId = loomIdMatch[2];
            setEmbedUrl(`https://www.canva.com/design/${loomIdMatch[1]}/${embedId}/view?embed`);
          }
          else {
            const id = loomIdMatch[1] || loomIdMatch[2];

            setEmbedUrl(`${decodePart1}${id}/edit`) || setEmbedUrl(`https://www.loom.com/embed/${id}?autoplay=false`);
          }
        }
      }
    }
  }, [storedisEditing]);


  const resetTimeout = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (!showWarning && url) {
        setShow(false);
        monday.storage.instance.setItem("show", show);
        setSubmitted(true);
        monday.storage.instance.setItem("submitted", submitted);
      }
    }, 10000); // 10 second
  };
  const styles = document.createElement("style");
  styles.innerHTML = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styles);
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer); // Cleanup in case component unmounts
  }, [embedUrl]);

  useEffect(() => {
    resetTimeout();
    const handleActivity = () => {
      resetTimeout();
    };

    // Listen for keypresses and mouse movements to detect activity
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('mousemove', handleActivity);

    return () => {
      // Clean up event listeners on unmount
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('mousemove', handleActivity);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [show, submitted, showWarning]);

  function sanitizeInput(url) {
    const cleanUrl = url.trim().replace(/<[^>]*>?/gm, ''); // strips HTML tags
    return cleanUrl;
  }

  const handleUrlChange = (event) => {
    console.log("The input URL is:", event.target.value);
    const inputUrl = sanitizeInput(event.target.value);
    console.log("The input URL after sanitization is:", inputUrl);
    setUrl(inputUrl);

    setChkinput(true);
    monday.storage.instance.setItem("url", inputUrl);

    const loomIdMatch = inputUrl?.match(matchingSequence);

    if (loomIdMatch && (loomIdMatch[1] || loomIdMatch[2])) {

      if (iscanva && loomIdMatch[2] && loomIdMatch[1]) {
        const embedId = loomIdMatch[2];
        setEmbedUrl(`https://www.canva.com/design/${loomIdMatch[1]}/${embedId}/view?embed`);
      }
      else {
        const id = loomIdMatch[1] || loomIdMatch[2];
        setEmbedUrl(`${decodePart1}${id}${decodePart2 ?? ''}`);
      }
      // setShow(false);
      setShowWarning(false);
      setIsEditing(false);
      setIsValidUrl(true);
    } else {

      const loomIdMatch = defaultUrl?.match(matchingSequence2);
      if (loomIdMatch && (loomIdMatch[1] || loomIdMatch[2])) {

        setEmbedUrl(`https://www.loom.com/embed/${loomIdMatch[1]}?autoplay=false`);
        setShowWarning(false);
      } else {
        setShowWarning(true);
        setEmbedUrl(defUrl);
      }
      setShowWarning(true);

    }
    if (inputUrl === "") {
      const loomIdMatch = defaultUrl?.match(matchingSequence2);
      if (loomIdMatch && (loomIdMatch[1] || loomIdMatch[2])) {

        setEmbedUrl(`https://www.loom.com/embed/${loomIdMatch[1]}?autoplay=false`);
        setShowWarning(false);
      } else {
        setShowWarning(true);
        setEmbedUrl(defUrl);
      }
      // setShowWarning(false);
      // setIsValidUrl(false);
      monday.storage.instance.setItem("url", defUrl);
    }
  };

  const DEFAULT_WIDTH = 600;
  const DEFAULT_HEIGHT = 400;

  const handleWidthChange = (e) => {
    const sanitizedWidth = sanitizeInput(e.target.value);
    monday.storage.instance.setItem("width", sanitizedWidth);
    setWidth(sanitizedWidth); // Allow user to type freely

  };

  const handleHeightChange = (e) => {
    const sanitizedHeight = sanitizeInput(e.target.value);
    monday.storage.instance.setItem("height", sanitizedHeight);

    setHeight(sanitizedHeight); // Allow user to type freely
  };

  const validateWidth = () => {
    if (/^0\d+$/.test(width) || Number(width) < 0) {

      setShowdimWarning(true);
      setShowWarning2(true);
      setWidth(DEFAULT_WIDTH);
    } else {
      setShowdimWarning(false);
      setShowWarning2(false);
      setWidth(width ? Math.max(Number(width), 600) : DEFAULT_WIDTH);
    }
  };

  const validateHeight = () => {
    if (/^0\d+$/.test(height) || Number(height) < 0) {
      setShowdimWarning(true);
      setShowWarning2(true);
      setHeight(DEFAULT_HEIGHT);
    } else {
      setShowdimWarning(false);
      setShowWarning2(false);
      setHeight(height ? Math.max(Number(height), 400) : DEFAULT_HEIGHT);
    }
  };


  const toggleEditMode = () => {
    const newEditMode = !isEditing;
    setIsEditing(newEditMode);
    monday.storage.instance.setItem("isEditing", newEditMode);

    if (newEditMode) {
      const slideIdMatch = url?.match(matchingSequence);
      if (slideIdMatch && slideIdMatch[1]) {
        setEmbedUrl(`${decodePart1}${slideIdMatch[1]}/edit`);
      }
    } else {
      const slideIdMatch = url?.match(matchingSequence);
      if (slideIdMatch && slideIdMatch[1]) {
        setEmbedUrl(`${decodePart1}${slideIdMatch[1]}/preview`);
      }
    }
  };


  return (
    <div >
      {isConsentFetched && !cookieConsent && (
        <div className="cookie-overlay">
          <div className="cookie-content">
            <h1>Cookie Consent</h1>
            <p> We use cookies to enhance your user experience. By using our app,
              you agree to our use of cookies.{" "}</p>
            <p><a href={cookiepolicy} >Learn more.</a></p>
            <button className="accept-button" onClick={handleAccept}>
              Accept Cookies
            </button>
          </div>
        </div>
      )}




      {(<div className="company">
        <img src={logo} alt="Company logo" style={{ height: "50px", width: "50px", position: "absolute", left: "0px" }} />
        <div className="name" >
          <b><span style={{ whiteSpace: "nowrap", height: "19px", color: fontCol }}>{appName}</span></b>
          <span style={{ height: "16px", textAlign: "left", color: fontCol }}> by Satisfaction Drivers</span>
        </div>
      </div>)}



      {embedUrl && (
        <div
          onMouseEnter={() => {
            if (submitted) {
              setShowEdit(true);
              monday.storage.instance.setItem("showEdit", showEdit);
            }
          }}
          onMouseLeave={() => {
            if (submitted) {
              setShowEdit(false);
              monday.storage.instance.setItem("showEdit", showEdit);
            }
          }}
          style={{ position: 'relative', width: 'auto', height: 'auto' }}>
          {loading && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100px',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  border: '4px solid rgb(255, 255, 255)',
                  borderTop: '4px solid #000',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
            </div>
          )}
          <iframe
            ref={iframeRef}
            src={embedUrl}
            width={
              /^\d+$/.test(String(width)) && String(width).startsWith("0") && width !== "0"
                ? 600
                : Math.max(600, Number(width) || 600)
            }
            height={
              /^\d+$/.test(String(height)) && String(height).startsWith("0") && height !== "0"
                ? 400
                : Math.max(400, Number(height) || 400)
            }
            frameBorder="0"
            allowFullScreen
            title="Video Player"
            style={{ marginBottom: "10px", marginRight: "0%" }}
          ></iframe>
          {submitted && !show && showEdit && (
            <i class="fa-solid fa-pen-to-square fa-xl" onClick={() => {
              setShow(true);
              monday.storage.instance.setItem("show", show);
            }} style={{
              width: "40px",
              height: "40px",
              position: 'absolute',
              bottom: '75px',
              right: '0',
              zIndex: 10,
              // marginTop: '20px',
              paddingTop: '18px',
              paddingLeft: '5px',
              zIndex: 10,
              backgroundColor: '#f1f3f4f2',
              borderRadius: "40px",
              color: 'black',
            }}></i>
          )}

        </div>
      )}

      {(ifEditing || (isApps && chkadmin)) && show && !showWarning && (embedUrl != defUrl) && (<>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={toggleEditMode}
          style={{
            // position: 'absolute',
            // bottom: '18px',
            // right: '140px',
            zIndex: 10,
            padding: '3px 6px',
            borderRadius: '20px',
            backgroundColor: isEditing ? '#0d6efd' : '#E5E5EA',
            color: isEditing ? 'white' : 'black',
            border: 'none',
            boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
            fontSize: '16px',
            transition: 'all 0.3s ease',
            cursor: 'pointer',
            outline: 'none',
            display: 'flex',
            alignItems: 'center',
            margin: 'auto'
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <div
            style={{
              width: '30px',
              height: '15px',
              backgroundColor: isEditing ? 'white' : '#C7C7CC',
              borderRadius: '15px',
              position: 'relative',
              marginRight: '10px',
              transition: 'background-color 0.3s ease',
            }}
          >
            <div
              style={{
                width: '13px',
                height: '13px',
                backgroundColor: isEditing ? '#007AFF' : 'white',
                borderRadius: '50%',
                position: 'absolute',
                top: '1px',
                left: isEditing ? '15px' : '1px',
                transition: 'left 0.3s ease',
                boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
              }}
            ></div>
          </div>
          {isEditing ? "Edit" : "View"}
        </button>
        <br /></>
      )}
      {(ifEditing || (isApps && chkadmin)) && !submitted && !showWarning && (embedUrl != defUrl) && (<>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={toggleEditMode}
          style={{
            // position: 'absolute',
            // bottom: '18px',
            // right: '140px',
            zIndex: 10,
            padding: '3px 6px',
            borderRadius: '20px',
            backgroundColor: isEditing ? '#0d6efd' : '#E5E5EA',
            color: isEditing ? 'white' : 'black',
            border: 'none',
            boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
            fontSize: '16px',
            transition: 'all 0.3s ease',
            cursor: 'pointer',
            outline: 'none',
            display: 'flex',
            alignItems: 'center',
            margin: 'auto'
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <div
            style={{
              width: '30px',
              height: '15px',
              backgroundColor: isEditing ? 'white' : '#C7C7CC',
              borderRadius: '15px',
              position: 'relative',
              marginRight: '10px',
              transition: 'background-color 0.3s ease',
            }}
          >
            <div
              style={{
                width: '13px',
                height: '13px',
                backgroundColor: isEditing ? '#007AFF' : 'white',
                borderRadius: '50%',
                position: 'absolute',
                top: '1px',
                left: isEditing ? '15px' : '1px',
                transition: 'left 0.3s ease',
                boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
              }}
            ></div>
          </div>
          {isEditing ? "Edit" : "View"}
        </button>
        <br /></>
      )}
      {!submitted &&
        (
          <>
            {isApps && (
              <div>
                <label style={{ color: fontCol }}>
                  {/* Select Google App: */}
                  <Dropdown style={{ marginLeft: "16px", display: "inline-block" }}>
                    <Dropdown.Toggle variant="primary" id="dropdown-app-selector">
                      {appLabel(app)}
                    </Dropdown.Toggle>

                    <Dropdown.Menu>
                      <Dropdown.Item onClick={() => handleAppChange("a")}>Google Calendar</Dropdown.Item>
                      <Dropdown.Item onClick={() => handleAppChange("b")}>Google Docs</Dropdown.Item>
                      <Dropdown.Item onClick={() => handleAppChange("c")}>Google Forms</Dropdown.Item>
                      <Dropdown.Item onClick={() => handleAppChange("d")}>Google Sheets</Dropdown.Item>
                      <Dropdown.Item onClick={() => handleAppChange("e")}>Google Slides</Dropdown.Item>
                      <Dropdown.Item onClick={() => handleAppChange("f")}>Select an option</Dropdown.Item>

                    </Dropdown.Menu>
                  </Dropdown>
                </label>
              </div>
            )}



            <div style={{ display: "flex", justifyContent: "center", width: "600px", position: "sticky", left: "29%" }}>
              <label style={{ color: fontCol }}>
                {dashUrl} URL:
                <input
                  type="text"
                  value={((url === defaultUrl) || (url === defUrl)) ? "" : url}
                  onChange={handleUrlChange}
                />
              </label>
              <label style={{ color: fontCol }}>
                Width:
                <input
                  type="number"
                  value={width}
                  onChange={handleWidthChange}  // Allows typing
                  onBlur={validateWidth}        // Validates after user finishes typing
                  style={{ marginLeft: "10px" }}
                />
              </label>

              <label style={{ color: fontCol }}>
                Height:
                <input
                  type="number"
                  value={height}
                  onChange={handleHeightChange} // Allows typing
                  onBlur={validateHeight}       // Validates after user finishes typing
                  style={{ marginLeft: "10px" }}
                />
              </label>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => { if (!showWarning && url && chkinput) { setSubmitted(true); setShow(false); setShowEdit(false); monday.storage.instance.setItem("show", show); monday.storage.instance.setItem("submitted", submitted); monday.storage.instance.setItem("showEdit", showEdit); } }}
                style={{ height: "42px", marginTop: "36px", marginLeft: "40px", width: "100px" }}
              >
                Done
              </button>
            </div>
          </>
        )}

      {show && (
        <>
          {isApps && (
            <div>
              <label style={{ color: fontCol }}>
                {/* Select Google App: */}
                <Dropdown style={{ marginLeft: "16px", display: "inline-block" }}>
                  <Dropdown.Toggle variant="primary" id="dropdown-app-selector">
                    {appLabel(app)}
                  </Dropdown.Toggle>

                  <Dropdown.Menu>
                    <Dropdown.Item onClick={() => handleAppChange("a")}>Google Calendar</Dropdown.Item>
                    <Dropdown.Item onClick={() => handleAppChange("b")}>Google Docs</Dropdown.Item>
                    <Dropdown.Item onClick={() => handleAppChange("c")}>Google Forms</Dropdown.Item>
                    <Dropdown.Item onClick={() => handleAppChange("d")}>Google Sheets</Dropdown.Item>
                    <Dropdown.Item onClick={() => handleAppChange("e")}>Google Slides</Dropdown.Item>
                    <Dropdown.Item onClick={() => handleAppChange("f")}>Select an option</Dropdown.Item>

                  </Dropdown.Menu>
                </Dropdown>
              </label>
            </div>
          )}


          <div style={{ display: "flex", justifyContent: "center", width: "600px", position: "sticky", left: "29%" }}>
            <label style={{ color: fontCol }}>
              {dashUrl} URL:
              <input
                type="text"
                value={((url === defaultUrl) || (url === defUrl)) ? "" : url}
                onChange={handleUrlChange}
                style={{ marginLeft: "10px" }}
              />
            </label>
            <label style={{ color: fontCol }}>
              Width:
              <input
                type="number"
                value={width}
                onChange={handleWidthChange}
                onBlur={validateWidth}
                style={{ marginLeft: "10px" }}
              />
            </label>
            <label style={{ color: fontCol }}>
              Height:
              <input
                type="number"
                value={height}
                onChange={handleHeightChange}
                onBlur={validateHeight}
                style={{ marginLeft: "10px" }}
              />
            </label>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => { if (!chkinput) { setShowWarning(true); return; } if (!showWarning && url && chkinput) { setShow(false); } setShowEdit(false); monday.storage.instance.setItem("show", show); monday.storage.instance.setItem("showEdit", showEdit); }}
              style={{ height: "42px", marginTop: "36px", marginLeft: "40px", width: "100px" }}
            >
              Done
            </button>
          </div>
        </>
      )}

      {(showWarning ) && (
        <div className="alert alert-danger" role="alert" style={{ margin: "5px", width: "600px" }}>
          Invalid {dashUrl} URL. Please check the link and try again.
        </div>
      )}

      {showWarning2 && (
        <div className="alert alert-danger" role="alert" style={{ margin: "5px", width: "600px" }}>
          Enter a valid positive number. Leading zeros are not allowed.
        </div>
      )}

      {/* {showdimensionWarning && (
        <div className="alert alert-danger" role="alert" style={{ margin: "5px", width: "600px" }}>
          Enter a valid positive number. Leading zeros are not allowed.
        </div>
      )} */}

      {(<div className="details">
        <div className="info">
          <div >
            <h4 style={{ textAlign: "left", height: "36px" }}>Additional information</h4>
            <p style={{ height: "60px", marginBottom: "16px", marginTop: "16px", textAlign: "left" }}>Explore additional resources to learn how to set up and utilize app.</p>
            <button type="button" class="btn btn-primary" style={{ width: "140px", marginTop: "10px" }}><a href={docLink} target='_blank'>Documentation</a></button>

          </div>
          <div>
            <h4 style={{ textAlign: "left", height: "36px" }}>Premium support</h4>
            <p style={{ height: "60px", marginBottom: "16px", marginTop: "16px", textAlign: "left" }}>Our dedicated team is available to assist you with any questions or concerns. Feel free to reach out!</p>
            <button type="button" class="btn btn-primary" style={{ width: "180px", marginTop: "10px", textAlign: "center" }}><a href="https://satisfactiondrivers.com/contact-us" target='_blank'>Premium Support</a></button>
          </div>
        </div>
      </div>)}


    </div>
  );
};

export default Header;
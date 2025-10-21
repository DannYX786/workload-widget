import React from 'react';
import './App.css';
import logo from './calendar-sync.png';

const ViewPage = ({ fontCol, bgCol }) => {
  return (
    <div>
      <div className='center-container'>
        <p style={{ height: "29px", color: fontCol }}>
          As a viewer, you are unable to use the Google Calendar Appointment Sync for monday.
        </p>
      </div>
      <img 
        className='viewimg' 
        src={logo} 
        style={{ height: "70px", width: "70px" }}
        alt="Google Calendar Sync"
      />
    </div>
  );
};

export default ViewPage;

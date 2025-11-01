import React, { useState, useEffect } from 'react';
import { getCalendars } from '../services/api';

const CalendarSelector = ({ userId, onCalendarSelect, selectedCalendarId }) => {
  const [calendars, setCalendars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCalendars();
  }, [userId]);

  const fetchCalendars = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await getCalendars(userId);
      setCalendars(response.calendars || []);
      
      // Auto-select primary calendar if no selection exists
      if (!selectedCalendarId && response.calendars && response.calendars.length > 0) {
        const primaryCalendar = response.calendars.find(cal => cal.primary);
        if (primaryCalendar) {
          onCalendarSelect(primaryCalendar.id);
        }
      }
    } catch (err) {
      console.error('Error fetching calendars:', err);
      setError(err.message || 'Failed to fetch calendars');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const calendarId = event.target.value;
    onCalendarSelect(calendarId);
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '20px', 
        textAlign: 'center',
        backgroundColor: '#f6f7fb',
        borderRadius: '8px',
        marginBottom: '16px'
      }}>
        <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />
        Loading calendars...
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <i className="fas fa-exclamation-triangle" /> {error}
        <button 
          className="btn btn-sm btn-outline-danger" 
          onClick={fetchCalendars}
          style={{ marginLeft: '12px' }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: '#323338'
      }}>
        <i className="fas fa-calendar-alt" /> Step 2: Select Calendar
      </h3>

      <p style={{ color: '#676879', marginBottom: '16px' }}>
        Choose which Google Calendar you want to sync appointments from.
      </p>

      <div style={{
        border: '1px solid #d0d4e4',
        borderRadius: '8px',
        padding: '20px',
        backgroundColor: '#ffffff'
      }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '8px',
          fontWeight: 'bold',
          color: '#323338'
        }}>
          Google Calendar
        </label>
        
        <select
          className="form-select"
          value={selectedCalendarId || ''}
          onChange={handleChange}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '14px',
            border: '1px solid #d0d4e4',
            borderRadius: '4px'
          }}
        >
          <option value="">-- Select a calendar --</option>
          {calendars.map((calendar) => (
            <option key={calendar.id} value={calendar.id}>
              {calendar.summary} {calendar.primary ? '(Primary)' : ''}
            </option>
          ))}
        </select>

        {selectedCalendarId && (
          <div style={{ 
            marginTop: '12px',
            padding: '12px',
            backgroundColor: '#e6f4ea',
            borderRadius: '4px',
            fontSize: '14px'
          }}>
            <i className="fas fa-check-circle" style={{ color: '#00c875', marginRight: '8px' }} />
            Calendar selected successfully
          </div>
        )}

        {calendars.length === 0 && (
          <div className="alert alert-warning" role="alert" style={{ marginTop: '12px' }}>
            <i className="fas fa-info-circle" /> No calendars found. Please make sure you have calendars in your Google account.
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarSelector;







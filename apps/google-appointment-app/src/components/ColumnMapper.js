import React, { useState, useEffect } from 'react';

const ColumnMapper = ({ boardColumns, onMappingChange, initialMapping = {} }) => {
  const [mappings, setMappings] = useState({
    eventTitle: '',
    eventStart: '',
    eventEnd: '',
    attendeeEmail: '',
    attendeeName: '',
    eventStatus: '',
    eventDescription: '',
    eventLocation: '',
    eventUrl: '',
    externalId: '',
    ...initialMapping
  });

  const [validationErrors, setValidationErrors] = useState([]);

  useEffect(() => {
    validateMappings();
  }, [mappings, boardColumns]);

  const googleFields = [
    { 
      key: 'eventTitle', 
      label: 'Event Title', 
      required: true, 
      acceptedTypes: ['text', 'name'],
      description: 'The name/title of the calendar event'
    },
    { 
      key: 'eventStart', 
      label: 'Start Date/Time', 
      required: true, 
      acceptedTypes: ['date', 'datetime'],
      description: 'When the appointment starts'
    },
    { 
      key: 'eventEnd', 
      label: 'End Date/Time', 
      required: false, 
      acceptedTypes: ['date', 'datetime'],
      description: 'When the appointment ends'
    },
    { 
      key: 'attendeeEmail', 
      label: 'Attendee Email', 
      required: false, 
      acceptedTypes: ['text', 'email'],
      description: 'Email addresses of attendees'
    },
    { 
      key: 'attendeeName', 
      label: 'Attendee Name', 
      required: false, 
      acceptedTypes: ['text', 'people'],
      description: 'Names of attendees'
    },
    { 
      key: 'eventStatus', 
      label: 'Event Status', 
      required: false, 
      acceptedTypes: ['status', 'text'],
      description: 'Status (Confirmed, Cancelled, etc.)'
    },
    { 
      key: 'eventDescription', 
      label: 'Description', 
      required: false, 
      acceptedTypes: ['long_text', 'text'],
      description: 'Event description/notes'
    },
    { 
      key: 'eventLocation', 
      label: 'Location', 
      required: false, 
      acceptedTypes: ['text', 'location'],
      description: 'Meeting location'
    },
    { 
      key: 'eventUrl', 
      label: 'Event URL', 
      required: false, 
      acceptedTypes: ['link', 'text'],
      description: 'Link to Google Calendar event'
    },
    { 
      key: 'externalId', 
      label: 'External ID (Hidden)', 
      required: false, 
      acceptedTypes: ['text'],
      description: 'Used to track synced events (recommended)'
    }
  ];

  const validateMappings = () => {
    const errors = [];
    
    // Check required fields
    googleFields.forEach(field => {
      if (field.required && !mappings[field.key]) {
        errors.push(`${field.label} is required`);
      }
    });

    // Check if selected columns exist
    Object.entries(mappings).forEach(([field, columnId]) => {
      if (columnId && !boardColumns.find(col => col.id === columnId)) {
        const fieldInfo = googleFields.find(f => f.key === field);
        errors.push(`Selected column for ${fieldInfo?.label} no longer exists`);
      }
    });

    setValidationErrors(errors);
    
    // Notify parent of validation status
    if (onMappingChange) {
      onMappingChange(mappings, errors.length === 0);
    }
  };

  const handleMappingChange = (fieldKey, columnId) => {
    const newMappings = {
      ...mappings,
      [fieldKey]: columnId
    };
    setMappings(newMappings);
  };

  const getColumnsByType = (acceptedTypes) => {
    return boardColumns.filter(col => 
      acceptedTypes.includes(col.type) || acceptedTypes.includes('text')
    );
  };

  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: '#323338'
      }}>
        <i className="fas fa-random" /> Step 4: Map Calendar Fields to Board Columns
      </h3>

      <p style={{ color: '#676879', marginBottom: '16px' }}>
        Map Google Calendar event fields to columns in your monday.com board.
        <span style={{ color: '#e2445c', marginLeft: '4px' }}>*</span> indicates required fields.
      </p>

      {validationErrors.length > 0 && (
        <div className="alert alert-warning" role="alert" style={{ marginBottom: '16px' }}>
          <i className="fas fa-exclamation-triangle" /> Please complete the required mappings:
          <ul style={{ marginTop: '8px', marginBottom: '0' }}>
            {validationErrors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <div style={{
        border: '1px solid #d0d4e4',
        borderRadius: '8px',
        padding: '20px',
        backgroundColor: '#ffffff'
      }}>
        {googleFields.map((field) => {
          const compatibleColumns = getColumnsByType(field.acceptedTypes);
          
          return (
            <div 
              key={field.key}
              style={{
                marginBottom: '20px',
                paddingBottom: '20px',
                borderBottom: '1px solid #e6e9ef'
              }}
            >
              <label style={{ 
                display: 'block', 
                marginBottom: '8px',
                fontWeight: 'bold',
                color: '#323338'
              }}>
                {field.label}
                {field.required && <span style={{ color: '#e2445c', marginLeft: '4px' }}>*</span>}
              </label>

              <p style={{ 
                fontSize: '12px', 
                color: '#676879', 
                marginBottom: '8px',
                fontStyle: 'italic'
              }}>
                {field.description}
              </p>

              <select
                className="form-select"
                value={mappings[field.key] || ''}
                onChange={(e) => handleMappingChange(field.key, e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  fontSize: '14px',
                  border: field.required && !mappings[field.key] ? '2px solid #e2445c' : '1px solid #d0d4e4',
                  borderRadius: '4px'
                }}
              >
                <option value="">-- Select column --</option>
                {compatibleColumns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.title} ({column.type})
                  </option>
                ))}
              </select>

              {field.required && !mappings[field.key] && (
                <div style={{ 
                  fontSize: '12px', 
                  color: '#e2445c', 
                  marginTop: '4px' 
                }}>
                  This field is required
                </div>
              )}

              {compatibleColumns.length === 0 && (
                <div style={{ 
                  fontSize: '12px', 
                  color: '#fdab3d', 
                  marginTop: '4px' 
                }}>
                  <i className="fas fa-info-circle" /> No compatible columns found. Recommended types: {field.acceptedTypes.join(', ')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {validationErrors.length === 0 && mappings.eventTitle && mappings.eventStart && (
        <div className="alert alert-success" role="alert" style={{ marginTop: '16px' }}>
          <i className="fas fa-check-circle" /> All required fields are mapped! You can proceed to activate sync.
        </div>
      )}
    </div>
  );
};

export default ColumnMapper;







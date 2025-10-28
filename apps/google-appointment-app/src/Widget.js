import React, { useEffect, useState } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function Widget() {
  const [userId, setUserId] = useState('');
  const [status, setStatus] = useState(null);

  useEffect(() => {
    // Monday SDK is not strictly required here; pass userId via query if needed
    const params = new URLSearchParams(window.location.search);
    const uid = params.get('userId') || '';
    setUserId(uid);
    if (uid) {
      axios.get(`${BACKEND_URL}/api/sync-status/${uid}`).then(r => setStatus(r.data));
    }
  }, []);

  return (
    <div style={{ padding: 12 }}>
      <h3>Appointments Sync Status</h3>
      {!userId && <p>Missing userId</p>}
      {status && (
        <ul>
          <li>Google Auth: {status.isAuthenticated ? 'Yes' : 'No'}</li>
          <li>Has Config: {status.hasConfig ? 'Yes' : 'No'}</li>
          <li>Active: {status.isActive ? 'Yes' : 'No'}</li>
          <li>Last Sync: {status.lastSync || '—'}</li>
        </ul>
      )}
      <pre style={{ background: '#f8f8f8', padding: 8 }}>
        {JSON.stringify(status?.logs || [], null, 2)}
      </pre>
    </div>
  );
}



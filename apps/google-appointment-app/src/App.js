import React, { useEffect, useMemo, useState } from 'react';
import mondaySdk from 'monday-sdk-js';
import axios from 'axios';

const monday = mondaySdk();
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const openPopup = (url) => {
  const width = 520;
  const height = 640;
  const left = window.screenX + (window.innerWidth - width) / 2;
  const top = window.screenY + (window.innerHeight - height) / 2;
  window.open(url, 'oauth', `width=${width},height=${height},left=${left},top=${top}`);
};

function App() {
  const [context, setContext] = useState(null);
  const [userId, setUserId] = useState('');
  const [status, setStatus] = useState(null);
  const [mondayStatus, setMondayStatus] = useState(null);
  const [boards, setBoards] = useState([]);
  const [boardId, setBoardId] = useState('');
  const [calendars, setCalendars] = useState([]);
  const [calendarId, setCalendarId] = useState('');
  const [columnMappings, setColumnMappings] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    monday.get('context').then(({ data }) => {
      setContext(data);
      setUserId(String(data?.user?.id || data?.userId || ''));
      if (data?.boardId) setBoardId(String(data.boardId));
    });
  }, []);

  const api = useMemo(() => {
    return axios.create({ baseURL: BACKEND_URL });
  }, []);

  const refreshStatuses = React.useCallback(async () => {
    if (!userId) return;
    console.log('Refreshing statuses for user:', userId);
    const [g, m, s] = await Promise.all([
      api.get(`/auth/status/${userId}`).then(r => r.data).catch(() => ({ authenticated: false })),
      api.get(`/auth/monday/status/${userId}`).then(r => r.data).catch(() => ({ authenticated: false })),
      api.get(`/api/sync-status/${userId}`).then(r => r.data).catch(() => ({})),
    ]);
    console.log('Google status:', g);
    console.log('Monday status:', m);
    setStatus(g);
    setMondayStatus(m);
    if (s?.hasConfig) {
      const cfg = await api.get(`/api/sync-config/${userId}`).then(r => r.data.config).catch(() => null);
      if (cfg) {
        setBoardId(String(cfg.boardId || ''));
        setCalendarId(String(cfg.calendarId || ''));
        setColumnMappings(cfg.columnMappings || {});
      }
    }
  }, [userId, api]);

  useEffect(() => {
    const onMessage = (e) => {
      console.log('Received postMessage:', e.data);
      if (!e?.data?.type) return;
      if (e.data.type === 'GOOGLE_AUTH_SUCCESS') {
        console.log('Google auth success, refreshing...');
        refreshStatuses();
      }
      if (e.data.type === 'MONDAY_AUTH_SUCCESS') {
        console.log('Monday auth success, refreshing...');
        refreshStatuses();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [refreshStatuses]);

  useEffect(() => { refreshStatuses(); }, [refreshStatuses]);

  const connectGoogle = () => openPopup(`${BACKEND_URL}/auth/google?userId=${encodeURIComponent(userId)}`);
  const connectMonday = () => openPopup(`${BACKEND_URL}/auth/monday?userId=${encodeURIComponent(userId)}`);

  const loadBoards = async () => {
    if (!userId) return;
    const res = await api.get(`/api/boards`, { params: { userId } });
    setBoards(res.data.boards || []);
  };

  const loadCalendars = async () => {
    if (!userId) return;
    const res = await api.get(`/api/calendars/${userId}`);
    setCalendars(res.data.calendars || []);
  };

  const loadColumns = async (id) => {
    if (!userId || !id) return { columns: [] };
    const res = await api.get(`/api/boards/${id}`, { params: { userId } });
    return res.data.board || { columns: [] };
  };

  const saveConfig = async () => {
    setLoading(true);
    try {
      await api.post('/api/sync-config', {
        userId,
        config: { boardId, calendarId, columnMappings }
      });
    } finally {
      setLoading(false);
    }
  };

  const startSync = async () => {
    setLoading(true);
    try {
      await api.post('/api/start-sync', { userId });
      await refreshStatuses();
    } finally { setLoading(false); }
  };

  const stopSync = async () => {
    setLoading(true);
    try {
      await api.post('/api/stop-sync', { userId });
      await refreshStatuses();
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: 16, fontFamily: 'Inter, sans-serif' }}>
      <h2>Google Appointments Sync</h2>
      {!userId && <p>Loading context…</p>}

      <section style={{ marginBottom: 16 }}>
        <h3>1. Connect Accounts</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={connectGoogle} disabled={!userId}>
            {status?.authenticated ? 'Google Connected' : 'Connect Google'}
          </button>
          <button onClick={connectMonday} disabled={!userId}>
            {mondayStatus?.authenticated ? 'Monday Connected' : 'Connect Monday'}
          </button>
        </div>
      </section>

      <section style={{ marginBottom: 16 }}>
        <h3>2. Choose Board & Calendar</h3>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={loadBoards} disabled={!mondayStatus?.authenticated}>Load Boards</button>
          <select value={boardId} onChange={(e) => setBoardId(e.target.value)}>
            <option value="">Select board</option>
            {boards.map(b => (<option key={b.id} value={b.id}>{b.name}</option>))}
          </select>
          <button onClick={loadCalendars} disabled={!status?.authenticated}>Load Calendars</button>
          <select value={calendarId} onChange={(e) => setCalendarId(e.target.value)}>
            <option value="">Select calendar</option>
            {calendars.map(c => (<option key={c.id} value={c.id}>{c.summary}</option>))}
          </select>
        </div>
      </section>

      <section style={{ marginBottom: 16 }}>
        <h3>3. Map Fields</h3>
        <FieldMapper boardId={boardId} loadColumns={loadColumns} value={columnMappings} onChange={setColumnMappings} />
        <button onClick={saveConfig} disabled={!boardId || !calendarId || loading}>Save Configuration</button>
      </section>

      <section style={{ marginBottom: 16 }}>
        <h3>4. Start Sync</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={startSync} disabled={loading}>Start</button>
          <button onClick={stopSync} disabled={loading}>Stop</button>
        </div>
      </section>

      <section>
        <h3>Status</h3>
        <pre style={{ background: '#f6f6f6', padding: 12 }}>
          {JSON.stringify({ status, mondayStatus }, null, 2)}
        </pre>
      </section>
    </div>
  );
}

function FieldMapper({ boardId, loadColumns, value, onChange }) {
  const [columns, setColumns] = useState([]);

  useEffect(() => {
    (async () => {
      if (!boardId) { setColumns([]); return; }
      const board = await loadColumns(boardId);
      setColumns(board.columns || []);
    })();
  }, [boardId]);

  const choose = (field, columnId) => onChange({ ...value, [field]: columnId || null });

  const options = (columns || []).map(c => (<option key={c.id} value={c.id}>{c.title} ({c.type})</option>));
  const Field = ({ label, field }) => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <label style={{ width: 180 }}>{label}</label>
      <select value={value[field] || ''} onChange={(e) => choose(field, e.target.value)}>
        <option value="">—</option>
        {options}
      </select>
    </div>
  );

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <Field label="Event title" field="eventTitle" />
      <Field label="Start" field="eventStart" />
      <Field label="End" field="eventEnd" />
      <Field label="Attendee name" field="attendeeName" />
      <Field label="Attendee email" field="attendeeEmail" />
      <Field label="Status" field="eventStatus" />
      <Field label="Description" field="eventDescription" />
      <Field label="Location" field="eventLocation" />
      <Field label="Event URL" field="eventUrl" />
      <Field label="External ID (text column)" field="externalId" />
    </div>
  );
}

export default App;



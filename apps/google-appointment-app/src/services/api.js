// API Service for Google Calendar to Monday.com sync
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://calsync-a36c94478b4e.herokuapp.com';

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// Authentication APIs

export const checkGoogleAuth = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/auth/status/${userId}`);
    return await handleResponse(response);
  } catch (error) {
    console.error('Error checking Google auth:', error);
    throw error;
  }
};

export const checkMondayAuth = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/auth/monday/status/${userId}`);
    return await handleResponse(response);
  } catch (error) {
    console.error('Error checking Monday auth:', error);
    throw error;
  }
};

export const initiateGoogleAuth = (userId) => {
  const authUrl = `${BACKEND_URL}/auth/google?userId=${encodeURIComponent(userId)}`;
  const popup = window.open(authUrl, 'Google OAuth', 'width=600,height=700');
  
  return new Promise((resolve, reject) => {
    const messageHandler = (event) => {
      if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
        window.removeEventListener('message', messageHandler);
        resolve(event.data);
      } else if (event.data.type === 'GOOGLE_AUTH_ERROR') {
        window.removeEventListener('message', messageHandler);
        reject(new Error(event.data.error || 'Authentication failed'));
      }
    };
    
    window.addEventListener('message', messageHandler);
    
    // Check if popup was closed
    const checkClosed = setInterval(() => {
      if (popup && popup.closed) {
        clearInterval(checkClosed);
        window.removeEventListener('message', messageHandler);
        reject(new Error('Authentication popup was closed'));
      }
    }, 1000);
  });
};

export const initiateMondayAuth = (userId) => {
  const authUrl = `${BACKEND_URL}/auth/monday?userId=${encodeURIComponent(userId)}`;
  const popup = window.open(authUrl, 'Monday OAuth', 'width=600,height=700');
  
  return new Promise((resolve, reject) => {
    const messageHandler = (event) => {
      if (event.data.type === 'MONDAY_AUTH_SUCCESS') {
        window.removeEventListener('message', messageHandler);
        resolve(event.data);
      } else if (event.data.type === 'MONDAY_AUTH_ERROR') {
        window.removeEventListener('message', messageHandler);
        reject(new Error(event.data.error || 'Authentication failed'));
      }
    };
    
    window.addEventListener('message', messageHandler);
    
    // Check if popup was closed
    const checkClosed = setInterval(() => {
      if (popup && popup.closed) {
        clearInterval(checkClosed);
        window.removeEventListener('message', messageHandler);
        reject(new Error('Authentication popup was closed'));
      }
    }, 1000);
  });
};

export const revokeGoogleAuth = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/auth/revoke/${userId}`, {
      method: 'POST',
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error revoking Google auth:', error);
    throw error;
  }
};

// Calendar APIs

export const getCalendars = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/calendars/${userId}`);
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching calendars:', error);
    throw error;
  }
};

// Monday Board APIs

export const getBoards = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/boards?userId=${encodeURIComponent(userId)}`);
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching boards:', error);
    throw error;
  }
};

export const getBoardDetails = async (boardId, userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/boards/${boardId}?userId=${encodeURIComponent(userId)}`);
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching board details:', error);
    throw error;
  }
};

// Sync Configuration APIs

export const saveSyncConfig = async (userId, config) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/sync-config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, config }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error saving sync config:', error);
    throw error;
  }
};

export const getSyncConfig = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/sync-config/${userId}`);
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching sync config:', error);
    throw error;
  }
};

export const getSyncStatus = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/sync-status/${userId}`);
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching sync status:', error);
    throw error;
  }
};

// Sync Control APIs

export const startSync = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/start-sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error starting sync:', error);
    throw error;
  }
};

export const stopSync = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/stop-sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error stopping sync:', error);
    throw error;
  }
};

export const manualSync = async (userId) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/manual-sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error performing manual sync:', error);
    throw error;
  }
};

export const getSyncLogs = async (userId, limit = 50) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/sync-status/${userId}?limit=${limit}`);
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching sync logs:', error);
    throw error;
  }
};


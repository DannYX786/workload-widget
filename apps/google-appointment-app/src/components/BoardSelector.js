import React, { useState, useEffect } from 'react';
import { getBoards, getBoardDetails } from '../services/api';

const BoardSelector = ({ userId, onBoardSelect, selectedBoardId, onBoardColumnsLoaded }) => {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingColumns, setLoadingColumns] = useState(false);
  const [error, setError] = useState(null);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    fetchBoards();
  }, [userId]);

  useEffect(() => {
    if (selectedBoardId) {
      fetchBoardColumns(selectedBoardId);
    }
  }, [selectedBoardId]);

  const fetchBoards = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await getBoards(userId);
      setBoards(response.boards || []);
      setUserData(response.user);
    } catch (err) {
      console.error('Error fetching boards:', err);
      setError(err.message || 'Failed to fetch boards');
    } finally {
      setLoading(false);
    }
  };

  const fetchBoardColumns = async (boardId) => {
    try {
      setLoadingColumns(true);
      const response = await getBoardDetails(boardId, userId);
      if (response.board && response.board.columns) {
        onBoardColumnsLoaded(response.board.columns);
      }
    } catch (err) {
      console.error('Error fetching board columns:', err);
      setError('Failed to fetch board columns');
    } finally {
      setLoadingColumns(false);
    }
  };

  const handleChange = (event) => {
    const boardId = event.target.value;
    onBoardSelect(boardId);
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
        Loading monday.com boards...
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <i className="fas fa-exclamation-triangle" /> {error}
        <button 
          className="btn btn-sm btn-outline-danger" 
          onClick={fetchBoards}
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
        <i className="fas fa-table" /> Step 3: Select monday.com Board
      </h3>

      <p style={{ color: '#676879', marginBottom: '16px' }}>
        Choose which monday.com board to sync your appointments to.
      </p>

      {userData && (
        <div style={{
          padding: '12px',
          backgroundColor: '#e6f4ea',
          borderRadius: '4px',
          marginBottom: '16px',
          fontSize: '14px'
        }}>
          <i className="fas fa-user" style={{ marginRight: '8px' }} />
          Connected as: <strong>{userData.name}</strong> ({userData.email})
        </div>
      )}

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
          monday.com Board
        </label>
        
        <select
          className="form-select"
          value={selectedBoardId || ''}
          onChange={handleChange}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '14px',
            border: '1px solid #d0d4e4',
            borderRadius: '4px'
          }}
          disabled={loadingColumns}
        >
          <option value="">-- Select a board --</option>
          {boards.map((board) => (
            <option key={board.id} value={board.id}>
              {board.name}
            </option>
          ))}
        </select>

        {loadingColumns && (
          <div style={{ 
            marginTop: '12px',
            padding: '12px',
            backgroundColor: '#f6f7fb',
            borderRadius: '4px',
            fontSize: '14px',
            textAlign: 'center'
          }}>
            <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />
            Loading board columns...
          </div>
        )}

        {selectedBoardId && !loadingColumns && (
          <div style={{ 
            marginTop: '12px',
            padding: '12px',
            backgroundColor: '#e6f4ea',
            borderRadius: '4px',
            fontSize: '14px'
          }}>
            <i className="fas fa-check-circle" style={{ color: '#00c875', marginRight: '8px' }} />
            Board selected successfully
          </div>
        )}

        {boards.length === 0 && (
          <div className="alert alert-warning" role="alert" style={{ marginTop: '12px' }}>
            <i className="fas fa-info-circle" /> No boards found. Please create a board in monday.com first.
          </div>
        )}
      </div>
    </div>
  );
};

export default BoardSelector;







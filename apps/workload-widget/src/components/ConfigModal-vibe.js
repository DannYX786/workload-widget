import React, { useState, useEffect } from 'react';
import { 
  Modal, 
  ModalContent, 
  ModalHeader,
  ModalFooter,
  Button,
  Checkbox,
  TextField,
  Flex,
  Text,
  Divider
} from '@vibe/core';
import { MOCK_COLUMNS } from '../mockData';
import './ConfigModal.css';

// Configuration Modal Component with Vibe UI (Conditions 11-19, 56, 57)
const ConfigModal = ({ isOpen, onClose, onSave, monday, initialConfig, useMockData, theme }) => {
  const [boardColumns, setBoardColumns] = useState([]);
  const [config, setConfig] = useState({
    boardId: null,
    dateColumnId: null,
    peopleColumnIds: [],
    effortColumnId: null,
    effortColumnType: null,
    mode: 'split',
    threshold: 40
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && initialConfig) {
      setConfig(initialConfig);
    }
  }, [isOpen, initialConfig]);

  useEffect(() => {
    if (isOpen) {
      loadBoardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const loadBoardData = async () => {
    setLoading(false);
    try {
      // Use mock data if enabled
      if (useMockData) {
        console.log('🎭 ConfigModal: Using mock columns');
        setBoardColumns(MOCK_COLUMNS);
        setConfig(prev => ({ ...prev, boardId: '12345678' }));
        setLoading(false);
        return;
      }

      // Get board context (Condition 11)
      const context = await monday.get('context');
      console.log('Context:', context);
      
      const boardId = context?.data?.boardIds?.[0] || context?.data?.boardId;
      console.log('Board ID:', boardId);
      
      if (!boardId) {
        console.error('No board ID found in context');
        alert('Could not detect board. Please make sure the widget is added to a board.');
        setLoading(false);
        return;
      }
      
      setConfig(prev => ({ ...prev, boardId }));

      // Fetch columns
      const query = `
        query ($boardId: [ID!]) {
          boards(ids: $boardId) {
            columns {
              id
              title
              type
            }
          }
        }
      `;
      
      console.log('Fetching columns for board:', boardId);
      const response = await monday.api(query, { variables: { boardId: [boardId] } });
      console.log('Columns response:', response);
      
      if (response?.data?.boards?.[0]?.columns) {
        setBoardColumns(response.data.boards[0].columns);
      } else {
        console.error('No columns found in response');
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading board data:', error);
      alert('Error loading board data: ' + error.message);
      setLoading(false);
    }
  };

  // Filter columns by type (Conditions 12-14)
  const dateColumns = boardColumns.filter(col => 
    col.type === 'date' || col.type === 'timeline'
  );
  
  const peopleColumns = boardColumns.filter(col => 
    col.type === 'people' || col.type === 'person'
  );
  
  const effortColumns = boardColumns.filter(col => 
    col.type === 'numeric' || col.type === 'numbers' || col.type === 'timetracking'
  );

  const handlePeopleColumnChange = (columnId) => {
    setConfig(prev => {
      const current = prev.peopleColumnIds || [];
      const updated = current.includes(columnId)
        ? current.filter(id => id !== columnId)
        : [...current, columnId];
      return { ...prev, peopleColumnIds: updated };
    });
  };

  const validate = () => {
    const newErrors = {};
    
    if (!config.dateColumnId) {
      newErrors.dateColumn = 'Please select a date/timeline column';
    }
    
    if (!config.peopleColumnIds || config.peopleColumnIds.length === 0) {
      newErrors.peopleColumns = 'Please select at least one people column';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      // Update effort column type based on selection
      if (config.effortColumnId) {
        const effortCol = effortColumns.find(col => col.id === config.effortColumnId);
        const updatedConfig = {
          ...config,
          effortColumnType: effortCol?.type || null
        };
        onSave(updatedConfig);
      } else {
        onSave(config);
      }
      // Close the modal after saving
      onClose();
    }
  };

  // Convert columns to Dropdown options
  const dateOptions = dateColumns.map(col => ({
    value: col.id,
    label: col.title
  }));

  const effortOptions = [
    { value: '', label: 'Use task count' },
    ...effortColumns.map(col => ({
      value: col.id,
      label: `${col.title} (${col.type})`
    }))
  ];

  console.log('📊 ConfigModal Debug:');
  console.log('boardColumns:', boardColumns);
  console.log('dateColumns:', dateColumns);
  console.log('dateOptions:', dateOptions);
  console.log('config.dateColumnId:', config.dateColumnId);
  console.log('effortOptions:', effortOptions);

  if (!isOpen) return null;

  return (
    <Modal
      id="config-modal"
      show={isOpen}
      onClose={onClose}
      width="600px"
      contentSpacing
      style={{ backgroundColor: '#ffffff', color: '#323338' }}
    >
      <ModalHeader
        title="Configure Workload Widget"
        description="Set up your workload tracking preferences"
        closeButton
      />
      
      <ModalContent>
        {loading ? (
          <Flex justify={Flex.justify.CENTER} align={Flex.align.CENTER} style={{ padding: '40px' }}>
            <Text style={{ color: '#323338' }}>Loading board data...</Text>
          </Flex>
        ) : (
          <Flex direction={Flex.directions.COLUMN} gap={Flex.gaps.MEDIUM} align={Flex.align.START} style={{ padding: 0, width: '100%' }}>
            
            {/* Date/Timeline Column - Single Select (Condition 12, 18) */}
            <div style={{ width: '100%' }}>
              <Text type="text2" weight="medium" style={{ marginBottom: '8px', display: 'block', color: '#323338' }}>
                Date/Timeline Column *
              </Text>
              <select
                value={config.dateColumnId || ''}
                onChange={(e) => setConfig(prev => ({ 
                  ...prev, 
                  dateColumnId: e.target.value || null 
                }))}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '14px',
                  borderRadius: '4px',
                  border: '1px solid #c5c7d0',
                  backgroundColor: theme?.bgCol || '#ffffff',
                  color: theme?.fontCol || '#323338',
                  cursor: 'pointer'
                }}
              >
                <option value="">Select a column</option>
                {dateOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              {errors.dateColumn && (
                <Text type="text2" style={{ marginTop: '4px', color: '#d83a52' }}>
                  {errors.dateColumn}
                </Text>
              )}
            </div>

            {/* People Columns - Multi Select (Condition 13, 17) */}
            <div style={{ width: '100%' }}>
              <Text type="text2" weight="medium" style={{ marginBottom: '8px', display: 'block', color: '#323338' }}>
                People Columns * (select multiple)
              </Text>
              <Flex direction={Flex.directions.COLUMN} gap={Flex.gaps.XS} align={Flex.align.START} style={{ marginLeft: '0px', width: '100%' }}>
                {peopleColumns.map(col => (
                  <Checkbox
                    key={col.id}
                    label={col.title}
                    checked={config.peopleColumnIds?.includes(col.id) || false}
                    onChange={() => handlePeopleColumnChange(col.id)}
                  />
                ))}
              </Flex>
              {errors.peopleColumns && (
                <Text type="text2" style={{ marginTop: '4px', color: '#d83a52' }}>
                  {errors.peopleColumns}
                </Text>
              )}
            </div>

            {/* Effort Column - Optional Single Select (Condition 14) */}
            <div style={{ width: '100%' }}>
              <Text type="text2" weight="medium" style={{ marginBottom: '8px', color: '#323338' }}>
                Effort Column (optional)
              </Text>
              <select
                value={config.effortColumnId || ''}
                onChange={(e) => setConfig(prev => ({ 
                  ...prev, 
                  effortColumnId: e.target.value || null 
                }))}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '14px',
                  borderRadius: '4px',
                  border: '1px solid #c5c7d0',
                  backgroundColor: theme?.bgCol || '#ffffff',
                  color: theme?.fontCol || '#323338',
                  cursor: 'pointer'
                }}
              >
                {effortOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <Text type="text2" style={{ marginTop: '4px', color: '#676879' }}>
                If not set, each task counts as 1 unit
              </Text>
            </div>

            <Divider />

            {/* Split vs Sum Mode - Toggle (Condition 15) */}
            <div style={{ width: '100%' }}>
              <Text type="text2" weight="medium" color="primary" style={{ marginBottom: '8px' }}>
                Distribution Mode *
              </Text>
              <Flex gap={Flex.gaps.SMALL}>
                <Button
                  kind={config.mode === 'split' ? 'primary' : 'tertiary'}
                  onClick={() => setConfig(prev => ({ ...prev, mode: 'split' }))}
                >
                  Split
                </Button>
                <Button
                  kind={config.mode === 'sum' ? 'primary' : 'tertiary'}
                  onClick={() => setConfig(prev => ({ ...prev, mode: 'sum' }))}
                >
                  Sum
                </Button>
              </Flex>
              <Text type="text2" color="secondary" style={{ marginTop: '4px' }}>
                {config.mode === 'split' 
                  ? 'Effort divided among assignees (6hrs ÷ 2 people = 3hrs each)'
                  : 'Full effort to each assignee (6hrs × 2 people = 6hrs each)'}
              </Text>
            </div>

            {/* Alert Threshold - Number Input (Condition 16) */}
            <div style={{ width: '100%' }}>
              <Text type="text2" weight="medium" color="primary" style={{ marginBottom: '8px' }}>
                Alert Threshold *
              </Text>
              <TextField
                type="number"
                value={config.threshold}
                onChange={(value) => setConfig(prev => ({ 
                  ...prev, 
                  threshold: parseFloat(value) || 0 
                }))}
                size="medium"
                placeholder="Enter threshold value"
              />
              <Text type="text2" color="secondary" style={{ marginTop: '4px' }}>
                Alert when workload exceeds this value
              </Text>
            </div>

          </Flex>
        )}
      </ModalContent>

      <ModalFooter>
        <Flex gap={Flex.gaps.SMALL} justify={Flex.justify.END}>
          <Button kind="tertiary" onClick={onClose}>
            Cancel
          </Button>
          <Button kind="primary" onClick={handleSave}>
            Save Configuration
          </Button>
        </Flex>
      </ModalFooter>
    </Modal>
  );
};

export default ConfigModal;

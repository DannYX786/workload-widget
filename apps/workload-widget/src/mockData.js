// Mock data for local development and testing
// Set this to true to use mock data, false to use real monday.com data
export const USE_MOCK_DATA = false; // Change this manually for testing

export const MOCK_ENABLED = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

export const MOCK_BOARD_ID = '12345678';

export const MOCK_COLUMNS = [
  { id: 'timeline', title: 'Timeline', type: 'timeline' },
  { id: 'date', title: 'Due Date', type: 'date' },
  { id: 'owner', title: 'Owner', type: 'people' },
  { id: 'designer', title: 'Designer', type: 'people' },
  { id: 'qa', title: 'QA', type: 'people' },
  { id: 'effort', title: 'Effort', type: 'numeric' },
  { id: 'time_tracking', title: 'Time Spent', type: 'timetracking' },
  { id: 'status', title: 'Status', type: 'status' }
];

export const MOCK_USERS = [
  { id: '101', name: 'D' },
  { id: '102', name: 'Alice' },
  { id: '103', name: 'FT' }
];

export const MOCK_ITEMS = [
  {
    id: '1001',
    name: 'Design UI Components',
    column_values: [
      {
        id: 'timeline',
        type: 'timeline',
        text: 'Dec 9 - Dec 15',
        value: JSON.stringify({ from: '2025-12-09', to: '2025-12-15' })
      },
      {
        id: 'owner',
        type: 'people',
        text: 'D',
        value: JSON.stringify({ personsAndTeams: [{ id: '101', name: 'D' }] })
      },
      {
        id: 'designer',
        type: 'people',
        text: 'Alice',
        value: JSON.stringify({ personsAndTeams: [{ id: '102', name: 'Alice' }] })
      },
      {
        id: 'effort',
        type: 'numeric',
        text: '8',
        value: '8'
      }
    ]
  },
  {
    id: '1002',
    name: 'Backend API Development',
    column_values: [
      {
        id: 'timeline',
        type: 'timeline',
        text: 'Dec 10 - Dec 20',
        value: JSON.stringify({ from: '2025-12-10', to: '2025-12-20' })
      },
      {
        id: 'owner',
        type: 'people',
        text: 'FT',
        value: JSON.stringify({ personsAndTeams: [{ id: '103', name: 'FT (Frank)' }] })
      },
      {
        id: 'designer',
        type: 'people',
        text: '',
        value: null
      },
      {
        id: 'qa',
        type: 'people',
        text: 'Alice',
        value: JSON.stringify({ personsAndTeams: [{ id: '102', name: 'Alice' }] })
      },
      {
        id: 'effort',
        type: 'numeric',
        text: '16',
        value: '16'
      }
    ]
  },
  {
    id: '1003',
    name: 'QA Testing & Review',
    column_values: [
      {
        id: 'timeline',
        type: 'timeline',
        text: 'Dec 11 - Dec 13',
        value: JSON.stringify({ from: '2025-12-11', to: '2025-12-13' })
      },
      {
        id: 'owner',
        type: 'people',
        text: 'Alice',
        value: JSON.stringify({ personsAndTeams: [{ id: '102', name: 'Alice' }] })
      },
      {
        id: 'designer',
        type: 'people',
        text: 'D',
        value: JSON.stringify({ personsAndTeams: [{ id: '101', name: 'D' }] })
      },
      {
        id: 'qa',
        type: 'people',
        text: 'FT',
        value: JSON.stringify({ personsAndTeams: [{ id: '103', name: 'FT (Frank)' }] })
      },
      {
        id: 'effort',
        type: 'numeric',
        text: '4',
        value: '4'
      }
    ]
  },
  {
    id: '1004',
    name: 'Documentation',
    column_values: [
      {
        id: 'timeline',
        type: 'timeline',
        text: 'Dec 15 - Dec 18',
        value: JSON.stringify({ from: '2025-12-15', to: '2025-12-18' })
      },
      {
        id: 'owner',
        type: 'people',
        text: 'D, Alice',
        value: JSON.stringify({ 
          personsAndTeams: [
            { id: '101', name: 'D' },
            { id: '102', name: 'Alice' }
          ] 
        })
      },
      {
        id: 'effort',
        type: 'numeric',
        text: '6',
        value: '6'
      }
    ]
  }
];

export const MOCK_CONFIG = {
  boardId: MOCK_BOARD_ID,
  dateColumnId: 'timeline',
  peopleColumnIds: ['owner', 'designer', 'qa'],
  effortColumnId: 'effort',
  effortColumnType: 'numeric',
  mode: 'split',
  threshold: 15
};

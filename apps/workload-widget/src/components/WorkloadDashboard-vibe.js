import React, { useState } from 'react';
import {
  Box,
  Flex,
  Heading,
  Text,
  Button,
  Avatar,
  IconButton,
  Loader
} from '@vibe/core';
import { Upgrade, NavigationChevronDown, NavigationChevronUp } from '@vibe/icons';

// Dashboard component with Vibe UI (Conditions 36-44, 66-69)
const WorkloadDashboard = ({ workloadData, threshold, onTaskClick, onSync, loading, theme }) => {
  const [expandedRows, setExpandedRows] = useState(new Set());

  // Helper function to get secondary background color based on theme
  const getSecondaryBgColor = () => {
    if (!theme?.bgCol) return '#f6f7fb';
    
    // Light theme - use light gray
    if (theme.bgCol === '#ffffff') return '#f6f7fb';
    
    // Dark theme - use darker navy
    if (theme.bgCol === '#181b34') return '#23263b';
    
    // Night/Black theme (#111111) - use slightly lighter black
    if (theme.bgCol === '#111111') return '#1a1a1a';
    
    // Default fallback - slightly darker than background
    return '#1a1a1a';
  };

  const toggleRow = (userId) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  };

  const handleTaskClick = (itemId) => {
    // Open item in monday.com (Condition 40, 69)
    onTaskClick(itemId);
  };

  if (loading) {
    return (
      <Flex 
        direction="column"
        align="center"
        justify="center"
        style={{ minHeight: '400px' }}
      >
        <Loader size={24} />
        <Text style={{ marginTop: 12, color: theme?.fontCol || '#323338' }}>Loading workload data...</Text>
      </Flex>
    );
  }

  if (!workloadData || workloadData.length === 0) {
    return (
      <Flex 
        direction="column"
        align="center"
        justify="center"
        style={{ minHeight: '400px' }}
      >
        <Text type="text1" style={{ color: theme?.fontCol ? `${theme.fontCol}80` : '#676879' }}>
          No workload data available. Click "Sync Now" to fetch data.
        </Text>
      </Flex>
    );
  }

  return (
    <Box padding={Box.paddings.MEDIUM} style={{ width: '100%' }}>
      
      {/* Dashboard Header with Sync Button (Condition 41) */}
      <Flex justify={Flex.justify.SPACE_BETWEEN} align={Flex.align.CENTER} style={{ marginBottom: 12, width: '100%' }}>
        <Heading type="h3" value="Team Workload" style={{ color: theme?.fontCol || '#323338' }} />
        <Button 
          leftIcon={Upgrade}
          onClick={onSync} 
          disabled={loading}
          kind="primary"
          size="small"
        >
          Sync Now
        </Button>
      </Flex>

      {/* Person Cards List (Condition 36, 37, 66) */}
      <Flex direction={Flex.directions.COLUMN} gap={Flex.gaps.XS} style={{ width: '100%' }}>
        {workloadData.map(person => {
          const isExpanded = expandedRows.has(person.userId);
          const isOverloaded = person.isOverloaded; // Condition 44, 47, 67

          return (
            <Box 
              key={person.userId}
              border={true}
              rounded={Box.roundeds.SMALL}
              padding={Box.paddings.SMALL}
              style={{
                cursor: 'pointer',
                transition: 'all 0.2s',
                borderColor: isOverloaded ? '#d83a52' : (theme?.fontCol ? `${theme.fontCol}20` : '#c5c7d0'),
                borderWidth: isOverloaded ? '2px' : '1px',
                width: '100%',
                backgroundColor: theme?.bgCol || '#ffffff'
              }}
            >
              
              {/* Person Header Row (Conditions 37, 38) */}
              <div
                onClick={() => toggleRow(person.userId)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(150px, 200px) 1fr auto',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%'
                }}
              >
                {/* Left: Avatar + Name */}
                <Flex align={Flex.align.CENTER} gap={Flex.gaps.SMALL} style={{ minWidth: 0 }}>
                  <Avatar
                    size="medium"
                    type={person.photo ? "img" : "text"}
                    src={person.photo}
                    text={person.name}
                    backgroundColor="lipstick"
                    style={{ flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0, overflow: 'hidden' }}>
                    <div style={{ 
                      fontWeight: 500, 
                      fontSize: '14px', 
                      color: theme?.fontCol || '#323338', 
                      marginBottom: '2px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {person.name}
                    </div>
                    <div style={{ 
                      fontSize: '14px', 
                      color: theme?.fontCol ? `${theme.fontCol}80` : '#676879',
                      whiteSpace: 'nowrap'
                    }}>
                      {person.items.length} task{person.items.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </Flex>

                {/* Center: Status Badge */}
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <div style={{
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '13px',
                    fontWeight: 500,
                    backgroundColor: isOverloaded ? '#ffe5e9' : '#e6f4ea',
                    color: isOverloaded ? '#d83a52' : '#0d7d3a',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    {isOverloaded ? (
                      <>⚠️ Overloaded</>
                    ) : (
                      <>✓ OK</>
                    )}
                  </div>
                </div>

                {/* Right: Workload Number + Chevron */}
                <Flex align={Flex.align.CENTER} gap={Flex.gaps.MEDIUM} justify={Flex.justify.END}>
                  <Flex direction={Flex.directions.COLUMN} align={Flex.align.END}>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: isOverloaded ? '#d83a52' : (theme?.fontCol || '#323338') }}>
                      {person.workload.toFixed(1)}
                    </div>
                    <div style={{ fontSize: '14px', color: theme?.fontCol ? `${theme.fontCol}80` : '#676879' }}>
                      units
                    </div>
                  </Flex>
                  <IconButton
                    icon={isExpanded ? NavigationChevronUp : NavigationChevronDown}
                    kind="tertiary"
                    size="small"
                  />
                </Flex>
              </div>

              {/* Expanded Task List (Conditions 38, 39, 68) */}
              {isExpanded && (
                <Box marginTop={Box.marginTops.SMALL}>
                  <Box
                    rounded={Box.roundeds.SMALL}
                    padding={Box.paddings.SMALL}
                    style={{
                      backgroundColor: getSecondaryBgColor()
                    }}
                  >
                    
                    {/* Task List Header */}
                    <div style={{ 
                      display: 'grid',
                      gridTemplateColumns: 'minmax(150px, 1fr) minmax(60px, auto) minmax(100px, auto)',
                      gap: '12px',
                      marginBottom: '6px',
                      paddingBottom: '6px',
                      borderBottom: theme?.fontCol ? `1px solid ${theme.fontCol}20` : '1px solid rgba(0, 0, 0, 0.1)',
                      fontWeight: 500,
                      fontSize: '14px',
                      color: theme?.fontCol ? `${theme.fontCol}80` : '#676879'
                    }}>
                      <div>Task</div>
                      <div style={{ textAlign: 'center' }}>Effort</div>
                      <div style={{ textAlign: 'center' }}>Date</div>
                    </div>

                    {/* Task Items */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {person.items.map(item => (
                        <div
                          key={item.itemId}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(150px, 1fr) minmax(60px, auto) minmax(100px, auto)',
                            gap: '12px',
                            padding: '6px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            transition: 'background-color 0.2s',
                            fontSize: '14px',
                            alignItems: 'center'
                          }}
                          className="task-item-hover"
                          onClick={() => handleTaskClick(item.itemId)}
                        >
                          <div style={{ 
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            color: theme?.fontCol || '#323338',
                            minWidth: 0
                          }}>
                            {item.name}
                          </div>
                          <div style={{ 
                            textAlign: 'center', 
                            color: theme?.fontCol || '#323338',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {item.effort.toFixed(1)}
                          </div>
                          <div style={{ 
                            textAlign: 'center', 
                            color: theme?.fontCol ? `${theme.fontCol}80` : '#676879',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {item.date || 'No date'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Box>
                </Box>
              )}
            </Box>
          );
        })}
      </Flex>

      {/* Custom CSS for hover effect */}
      <style>{`
        .task-item-hover:hover {
          background-color: ${theme?.bgCol === '#ffffff' ? 'rgba(0, 133, 255, 0.08)' : 'rgba(255, 255, 255, 0.1)'} !important;
        }
      `}</style>
    </Box>
  );
};

export default WorkloadDashboard;

import { dataService } from './dataService';

// Workload calculation engine (Conditions 28-35, 48-54)
export const workloadCalculator = {
  
  // Main calculation function
  calculateWorkload: (items, config) => {
    console.log('🔍 [workloadCalculator] calculateWorkload started');
    console.log('📊 [workloadCalculator] Config:', config);
    console.log('📋 [workloadCalculator] Processing', items.length, 'items');
    const { peopleColumnIds, effortColumnId, effortColumnType, mode } = config;
    const workloadMap = new Map(); // userId -> workload data

    items.forEach((item, index) => {
      console.log(`🔄 [workloadCalculator] Processing item ${index + 1}/${items.length}: ${item.name}`);
      // Extract all assignees from multiple people columns (Conditions 22, 32, 59)
      const assignees = workloadCalculator.extractAssignees(item, peopleColumnIds);
      console.log(`  👥 [workloadCalculator] Found ${assignees.length} assignees:`, assignees.map(a => a.name));
      
      // Skip if no assignees (Condition 48)
      if (assignees.length === 0) {
        console.log('  ⚠️ [workloadCalculator] Skipping - no assignees');
        return;
      }

      // Calculate effort for this item (Conditions 28, 29, 50)
      const effort = workloadCalculator.calculateItemEffort(item, effortColumnId, effortColumnType);
      console.log(`  💪 [workloadCalculator] Calculated effort: ${effort}`);

      // Get date for this item (Condition 23)
      const dateColumn = item.column_values.find(col => col.id === config.dateColumnId);
      const date = dataService.parseDateColumn(dateColumn);

      // Deduplicate assignees (Condition 52)
      const uniqueAssignees = workloadCalculator.deduplicateAssignees(assignees);
      console.log(`  🎯 [workloadCalculator] Unique assignees: ${uniqueAssignees.length}`);

      // Distribute effort based on mode (Conditions 30, 31)
      const effortPerPerson = mode === 'split' 
        ? effort / uniqueAssignees.length 
        : effort;
      console.log(`  📊 [workloadCalculator] Effort per person (${mode} mode): ${effortPerPerson}`);

      // Aggregate workload per person (Conditions 32, 33, 34, 35)
      uniqueAssignees.forEach(assignee => {
        if (!workloadMap.has(assignee.id)) {
          workloadMap.set(assignee.id, {
            userId: assignee.id,
            name: assignee.name,
            workload: 0,
            items: []
          });
        }

        const personData = workloadMap.get(assignee.id);
        personData.workload += effortPerPerson;
        personData.items.push({
          itemId: item.id,
          name: item.name,
          effort: effortPerPerson,
          date: date
        });
      });
    });

    const result = Array.from(workloadMap.values());
    console.log('✅ [workloadCalculator] Calculation complete');
    console.log('📊 [workloadCalculator] Total people with workload:', result.length);
    console.log('📊 [workloadCalculator] Workload summary:', result.map(p => `${p.name}: ${p.workload}`).join(', '));
    return result;
  },

  // Extract all assignees from multiple people columns (Condition 59)
  extractAssignees: (item, peopleColumnIds) => {
    console.log('    🔍 [workloadCalculator] extractAssignees for columns:', peopleColumnIds);
    const allAssignees = [];

    peopleColumnIds.forEach(columnId => {
      const column = item.column_values.find(col => col.id === columnId);
      if (column) {
        const people = dataService.parsePeopleColumn(column);
        console.log(`    ✅ [workloadCalculator] Column ${columnId}: ${people.length} people`);
        allAssignees.push(...people);
      } else {
        console.log(`    ⚠️ [workloadCalculator] Column ${columnId} not found in item`);
      }
    });

    return allAssignees;
  },

  // Deduplicate assignees by userId (Condition 52)
  deduplicateAssignees: (assignees) => {
    const seen = new Set();
    return assignees.filter(assignee => {
      if (seen.has(assignee.id)) {
        return false;
      }
      seen.add(assignee.id);
      return true;
    });
  },

  // Calculate effort for a single item (Conditions 28, 29, 60, 61)
  calculateItemEffort: (item, effortColumnId, effortColumnType) => {
    console.log('    🔍 [workloadCalculator] calculateItemEffort:', { effortColumnId, effortColumnType });
    // No effort column configured - use task count (Condition 28, 61)
    if (!effortColumnId) {
      console.log('    ✅ [workloadCalculator] No effort column - using task count (1)');
      return 1;
    }

    const effortColumn = item.column_values.find(col => col.id === effortColumnId);
    
    // Effort column exists but no value (Condition 50)
    if (!effortColumn) {
      console.log('    ⚠️ [workloadCalculator] Effort column not found in item');
      return 0;
    }

    // Parse based on column type (Conditions 24, 25, 60)
    if (effortColumnType === 'numeric' || effortColumnType === 'numbers') {
      const result = dataService.parseNumberColumn(effortColumn);
      console.log('    ✅ [workloadCalculator] Parsed numeric effort:', result);
      return result;
    } else if (effortColumnType === 'timetracking') {
      const result = dataService.parseTimeTrackingColumn(effortColumn);
      console.log('    ✅ [workloadCalculator] Parsed time tracking effort:', result);
      return result;
    }

    console.log('    ⚠️ [workloadCalculator] Unknown effort column type');
    return 0;
  },

  // Check if person is overloaded (Conditions 45, 46, 47, 67)
  isOverloaded: (workload, threshold) => {
    return workload > threshold;
  },

  // Apply threshold to all persons (Condition 65)
  applyThreshold: (workloadData, threshold) => {
    return workloadData.map(person => ({
      ...person,
      isOverloaded: workloadCalculator.isOverloaded(person.workload, threshold)
    }));
  }
};

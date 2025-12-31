// GraphQL data fetching service (Conditions 8, 20-27)
export const dataService = {
  // Fetch board columns metadata
  fetchBoardColumns: async (monday, boardId) => {
    console.log('🔍 [dataService] fetchBoardColumns called with boardId:', boardId);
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
    
    try {
      console.log('📡 [dataService] Sending GraphQL query for board columns...');
      const response = await monday.api(query, { variables: { boardId: [boardId] } });
      console.log('✅ [dataService] Received', response.data.boards[0].columns.length, 'columns');
      console.log('📋 [dataService] Columns:', response.data.boards[0].columns.map(c => `${c.title} (${c.type})`).join(', '));
      return response.data.boards[0].columns;
    } catch (error) {
      console.error('❌ [dataService] Failed to fetch board columns:', error);
      console.error('❌ [dataService] Error details:', error.message, error.stack);
      throw error;
    }
  },

  // Fetch board items with pagination support (Conditions 20-27)
  fetchBoardItems: async (monday, boardId, columnIds, cursor = null) => {
    console.log('🔍 [dataService] fetchBoardItems called with:', { boardId, columnIds, cursor });
    const columnIdsStr = columnIds.map(id => `"${id}"`).join(' ');
    
    const query = `
      query ($boardId: [ID!], $cursor: String) {
        boards(ids: $boardId) {
          items_page(limit: 100, cursor: $cursor) {
            cursor
            items {
              id
              name
              column_values(ids: [${columnIdsStr}]) {
                id
                type
                text
                value
              }
            }
          }
        }
      }
    `;
    
    try {
      console.log('📡 [dataService] Fetching board items page...');
      const response = await monday.api(query, { variables: { boardId: [boardId], cursor } });
      const itemsPage = response.data.boards[0].items_page;
      console.log('✅ [dataService] Fetched', itemsPage.items.length, 'items, hasMore:', itemsPage.cursor !== null);
      return itemsPage;
    } catch (error) {
      console.error('❌ [dataService] Failed to fetch board items:', error);
      console.error('❌ [dataService] Error details:', error.message, error.stack);
      throw error;
    }
  },

  // Fetch all items with pagination (Condition 26, 54)
  fetchAllItems: async (monday, boardId, columnIds) => {
    console.log('🔍 [dataService] fetchAllItems started for boardId:', boardId);
    let allItems = [];
    let cursor = null;
    let hasMore = true;
    let pageCount = 0;

    while (hasMore) {
      pageCount++;
      console.log(`📄 [dataService] Fetching page ${pageCount}...`);
      const page = await dataService.fetchBoardItems(monday, boardId, columnIds, cursor);
      allItems = allItems.concat(page.items);
      cursor = page.cursor;
      hasMore = cursor !== null;
    }

    console.log(`✅ [dataService] Fetched total ${allItems.length} items across ${pageCount} pages`);
    return allItems;
  },

  // Parse people column values (Condition 22)
  parsePeopleColumn: (columnValue) => {
    if (!columnValue || !columnValue.value) {
      console.log('⚠️ [dataService] parsePeopleColumn: No value found');
      return [];
    }
    
    try {
      const parsed = JSON.parse(columnValue.value);
      console.log('📋 [dataService] parsePeopleColumn: Parsed data:', parsed);
      
      if (!parsed || !parsed.personsAndTeams) {
        console.log('⚠️ [dataService] parsePeopleColumn: No personsAndTeams in parsed value');
        return [];
      }
      
      const people = parsed.personsAndTeams.map(person => {
        console.log('👤 [dataService] Person data:', person);
        return {
          id: person.id,
          name: person.name || columnValue.text || 'Unknown'
        };
      });
      console.log(`✅ [dataService] parsePeopleColumn: Found ${people.length} people:`, people);
      return people;
    } catch (error) {
      console.error('❌ [dataService] Failed to parse people column:', error);
      console.error('❌ [dataService] columnValue:', columnValue);
      return [];
    }
  },

  // Parse date/timeline column (Condition 23, 53)
  parseDateColumn: (columnValue) => {
    if (!columnValue || !columnValue.value) {
      console.log('⚠️ [dataService] parseDateColumn: No value found');
      return null;
    }
    
    try {
      const parsed = JSON.parse(columnValue.value);
      // Handle both date and timeline columns
      if (parsed.date) {
        console.log('✅ [dataService] parseDateColumn: Found date:', parsed.date);
        return parsed.date;
      }
      if (parsed.from) {
        console.log('✅ [dataService] parseDateColumn: Found timeline from:', parsed.from);
        return parsed.from;
      }
      console.log('⚠️ [dataService] parseDateColumn: Using text fallback:', columnValue.text);
      return columnValue.text || null;
    } catch (error) {
      console.error('❌ [dataService] parseDateColumn error:', error);
      return columnValue.text || null;
    }
  },

  // Parse effort column - Number type (Condition 24, 50, 51)
  parseNumberColumn: (columnValue) => {
    if (!columnValue || !columnValue.text) {
      console.log('⚠️ [dataService] parseNumberColumn: No text value');
      return 0;
    }
    
    const value = parseFloat(columnValue.text);
    const result = isNaN(value) ? 0 : value;
    console.log(`✅ [dataService] parseNumberColumn: Parsed "${columnValue.text}" -> ${result}`);
    return result;
  },

  // Parse effort column - Time Tracking type (Condition 25)
  parseTimeTrackingColumn: (columnValue) => {
    if (!columnValue || !columnValue.value) {
      console.log('⚠️ [dataService] parseTimeTrackingColumn: No value');
      return 0;
    }
    
    try {
      const parsed = JSON.parse(columnValue.value);
      const durationInSeconds = parsed.duration || 0;
      const hours = durationInSeconds / 3600;
      console.log(`✅ [dataService] parseTimeTrackingColumn: ${durationInSeconds}s -> ${hours}h`);
      return hours;
    } catch (error) {
      console.error('❌ [dataService] Failed to parse time tracking column:', error);
      console.error('❌ [dataService] columnValue:', columnValue);
      return 0;
    }
  },

  // Fetch user details
  fetchUsers: async (monday, userIds) => {
    console.log('🔍 [dataService] fetchUsers called with userIds:', userIds);
    const query = `
      query ($userIds: [ID!]) {
        users(ids: $userIds) {
          id
          name
          photo_thumb
        }
      }
    `;
    
    try {
      console.log('📡 [dataService] Fetching user details...');
      const response = await monday.api(query, { variables: { userIds } });
      console.log('✅ [dataService] Fetched', response.data.users.length, 'users');
      return response.data.users;
    } catch (error) {
      console.error('❌ [dataService] Failed to fetch users:', error);
      console.error('❌ [dataService] Error details:', error.message, error.stack);
      return [];
    }
  }
};

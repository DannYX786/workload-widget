// Storage service for configuration persistence (Condition 7)
export const storageService = {
  // Save configuration to Monday Storage API
  saveConfig: async (monday, config) => {
    console.log('💾 [storageService] Saving config:', config);
    try {
      const configStr = JSON.stringify(config);
      console.log('💾 [storageService] Serialized config length:', configStr.length);
      // Use app-level storage instead of instance-level to persist across board views
      await monday.storage.setItem('workload_config', configStr);
      console.log('✅ [storageService] Config saved successfully (app-level)');
      return { success: true };
    } catch (error) {
      console.error('❌ [storageService] Failed to save config:', error);
      console.error('❌ [storageService] Error details:', error.message, error.stack);
      return { success: false, error };
    }
  },

  // Load configuration from Monday Storage API
  loadConfig: async (monday) => {
    console.log('📂 [storageService] Loading config...');
    try {
      // Use app-level storage to load config from any board view
      const response = await monday.storage.getItem('workload_config');
      console.log('📂 [storageService] Raw data received:', response, 'Type:', typeof response);
      
      if (!response) {
        console.log('⚠️ [storageService] No config found in storage');
        return null;
      }
      
      // Handle different response structures from monday.storage.getItem
      let configStr;
      
      // Case 1: Response has data.value property (most common)
      if (response.data && response.data.value !== undefined) {
        console.log('📂 [storageService] Extracting value from response.data.value');
        configStr = response.data.value;
      }
      // Case 2: Response has value property directly
      else if (response.value !== undefined) {
        console.log('📂 [storageService] Extracting value from response.value');
        configStr = response.value;
      }
      // Case 3: Response is a string
      else if (typeof response === 'string') {
        console.log('📂 [storageService] Response is already a string');
        configStr = response;
      }
      // Unexpected format
      else {
        console.error('❌ [storageService] Unexpected response format:', response);
        return null;
      }
      
      if (!configStr) {
        console.log('⚠️ [storageService] Config string is empty');
        return null;
      }
      
      const config = JSON.parse(configStr);
      console.log('✅ [storageService] Config loaded (app-level):', config);
      return config;
    } catch (error) {
      console.error('❌ [storageService] Failed to load config:', error);
      console.error('❌ [storageService] Error details:', error.message, error.stack);
      return null;
    }
  }
};

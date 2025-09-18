import authService from '../services/authService';
import dataService from '../services/dataService';
import officerService from '../services/officerService';

export const testServerConnection = async () => {
  const results = {
    authConnection: false,
    dataConnection: false,
    officerConnection: false,
    errors: []
  };

  try {
    // Test data API connection
    await dataService.getPM25Data();
    results.dataConnection = true;
    console.log('✅ Data API connection successful');
  } catch (error) {
    results.errors.push(`Data API: ${error.message}`);
    console.log('❌ Data API connection failed:', error.message);
  }

  // Note: Auth and officer endpoints require authentication
  console.log('Test completed. Results:', results);
  return results;
};

export const testAuthConnection = async (credentials) => {
  try {
    await authService.login(credentials);
    console.log('✅ Authentication successful');
    return true;
  } catch (error) {
    console.log('❌ Authentication failed:', error.message);
    return false;
  }
};
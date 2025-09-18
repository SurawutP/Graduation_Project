import api from './api';

class OfficerService {
  // Get all officers
  async getAllOfficers() {
    try {
      const response = await api.get('/officers');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // Get officer by ID
  async getOfficerById(id) {
    try {
      const response = await api.get(`/officers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // Create new officer
  async createOfficer(officerData) {
    try {
      const response = await api.post('/officers', officerData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // Update officer
  async updateOfficer(id, officerData) {
    try {
      const response = await api.put(`/officers/${id}`, officerData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // Delete officer
  async deleteOfficer(id) {
    try {
      const response = await api.delete(`/officers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
}

export default new OfficerService();
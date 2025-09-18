import api from './api';

class DataService {
  // Get PM2.5 data
  async getPM25Data() {
    try {
      const response = await api.get('/pm25');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // Save new data (area, box_model, dispersion_area, open_meteo)
  async saveData(data) {
    try {
      const response = await api.post('/save-data', data);
      console.log('Data saved successfully:', response.data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // Update area data
  async updateArea(id, areaData) {
    try {
      const response = await api.put(`/update-area/${id}`, areaData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // Delete area data
  async deleteArea(id) {
    try {
      const response = await api.delete(`/delete-area/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
}

export default new DataService();
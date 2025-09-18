import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

export const useApi = (apiFunction, immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFunction(...args);
      setData(result);
      return result;
    } catch (err) {
      console.error('API Error:', err);
      setError(err);
      toast.error(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate]);

  return {
    data,
    loading,
    error,
    execute
  };
};

export const usePM25Data = () => {
  const [pm25Data, setPm25Data] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const dataService = (await import('../services/dataService')).default;
      const data = await dataService.getPM25Data();
      setPm25Data(data);
      return data;
    } catch (error) {
      console.error('Error fetching PM2.5 data:', error);
      toast.error('Failed to fetch PM2.5 data');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const saveData = async (newData) => {
    try {
      const dataService = (await import('../services/dataService')).default;
      const result = await dataService.saveData(newData);
      toast.success('Data saved successfully');
      await fetchData(); // Refresh data
      return result;
    } catch (error) {
      console.error('Error saving data:', error);
      toast.error('Failed to save data');
      throw error;
    }
  };

  const updateArea = async (id, areaData) => {
    try {
      const dataService = (await import('../services/dataService')).default;
      const result = await dataService.updateArea(id, areaData);
      toast.success('Area updated successfully');
      await fetchData(); // Refresh data
      return result;
    } catch (error) {
      console.error('Error updating area:', error);
      toast.error('Failed to update area');
      throw error;
    }
  };

  const deleteArea = async (id) => {
    try {
      const dataService = (await import('../services/dataService')).default;
      const result = await dataService.deleteArea(id);
      toast.success('Area deleted successfully');
      await fetchData(); // Refresh data
      return result;
    } catch (error) {
      console.error('Error deleting area:', error);
      toast.error('Failed to delete area');
      throw error;
    }
  };

  return {
    pm25Data,
    loading,
    fetchData,
    saveData,
    updateArea,
    deleteArea
  };
};
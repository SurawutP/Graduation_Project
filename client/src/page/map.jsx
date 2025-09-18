import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/navbar';
import MapComponent from '../components/map';
import dataService from '../services/dataService';
import { toast } from 'react-toastify';

export default function Map({ onLogout }) {
  const navigate = useNavigate();
  const [pm25Data, setPm25Data] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPM25Data();
  }, []);

  const fetchPM25Data = async () => {
    try {
      const data = await dataService.getPM25Data();
      setPm25Data(data);
    } catch (error) {
      console.error('Error fetching PM2.5 data:', error);
      toast.error('Failed to fetch PM2.5 data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      <Navbar onLogout={handleLogout} />
      
      <div className="bg-white rounded-lg shadow-lg p-6">

        {loading ? (
          <div className="flex justify-center items-center h-64">
            {/* <div>3%1B+%I-!9%...</div> */}
          </div>
        ) : (
          <MapComponent data={pm25Data} />
        )}
      </div>
    </div>
  );
}
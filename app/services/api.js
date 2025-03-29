import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api'; // Your backend API URL

// Get all lawyers
export const getLawyers = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/lawyers`);
    return response.data;
  } catch (error) {
    console.error('Error fetching lawyers:', error);
    throw error;
  }
};

// Add a new lawyer
export const addLawyer = async (lawyerData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/lawyers`, lawyerData);
    return response.data;
  } catch (error) {
    console.error('Error adding lawyer:', error);
    throw error;
  }
};

// Update lawyer details
export const updateLawyer = async (id, updateData) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/lawyers/${id}`, updateData);
    return response.data;
  } catch (error) {
    console.error('Error updating lawyer:', error);
    throw error;
  }
};

// Delete a lawyer
export const deleteLawyer = async (id) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/lawyers/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting lawyer:', error);
    throw error;
  }
};

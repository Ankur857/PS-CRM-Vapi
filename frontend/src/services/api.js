import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

export const createComplaint = (data) => API.post('/complaints', data);
export const getComplaintStatus = (id) => API.get(`/complaints/${id}`);
export const getAllComplaints = (params) => API.get('/complaints', { params });
export const updateComplaintStatus = (id, status) =>
  API.patch(`/complaints/${id}/status`, { status });

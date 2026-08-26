import api from './api';

export const getAllBreakdowns = async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await api.get(`/breakdowns${query ? `?${query}` : ''}`);
    return response.data.data.breakdowns;
};

export const getBreakdownsByEquipment = async (equipmentId) => {
    const response = await api.get(`/breakdowns/equipment/${equipmentId}`);
    return response.data.data.breakdowns;
};

export const createBreakdown = async (data) => {
    const response = await api.post('/breakdowns', data);
    return response.data.data.breakdown;
};

export const updateBreakdown = async (id, data) => {
    const response = await api.put(`/breakdowns/${id}`, data);
    return response.data.data.breakdown;
};
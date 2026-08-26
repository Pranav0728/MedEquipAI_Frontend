import api from './api';

export const getAllEquipment = async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await api.get(`/equipment${query ? `?${query}` : ''}`);
    return response.data.data.equipment;
};

export const getEquipmentById = async (id) => {
    const response = await api.get(`/equipment/${id}`);
    return response.data.data.equipment;
};

export const createEquipment = async (data) => {
    const response = await api.post('/equipment', data);
    return response.data.data.equipment;
};

export const updateEquipment = async (id, data) => {
    const response = await api.put(`/equipment/${id}`, data);
    return response.data.data.equipment;
};

export const deleteEquipment = async (id) => {
    const response = await api.delete(`/equipment/${id}`);
    return response.data;
};
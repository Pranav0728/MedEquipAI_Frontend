import api from './api';

export const getAllMaintenance = async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await api.get(`/maintenance${query ? `?${query}` : ''}`);
    return response.data.data.maintenance;
};

export const getMaintenanceByEquipment = async (equipmentId) => {
    const response = await api.get(`/maintenance/equipment/${equipmentId}`);
    return response.data.data.maintenance;
};

export const createMaintenance = async (data) => {
    const response = await api.post('/maintenance', data);
    return response.data.data.maintenance;
};

export const updateMaintenance = async (id, data) => {
    const response = await api.put(`/maintenance/${id}`, data);
    return response.data.data.maintenance;
};
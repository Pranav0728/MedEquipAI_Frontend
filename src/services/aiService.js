import api from './api';

export const analyzeEquipment = async (equipmentId) => {
    const response = await api.post('/ai/analyze', { equipmentId });
    return response.data.data;
};

export const chatWithAI = async (equipmentId, message, chatHistory = []) => {
    const response = await api.post('/ai/chat', { equipmentId, message, chatHistory });
    return response.data.data.response;
};
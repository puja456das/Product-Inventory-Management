import api from './api';

export const inventoryService = {
  getAll: () => api.get('/inventory'),
  adjustStock: (movement) => api.post('/inventory/adjust', movement),
  getMovements: () => api.get('/movements'),
  createMovement: (movement) => api.post('/movements', movement),
  updateInventory: (id, inventory) => api.put(`/inventory/${id}`, inventory),
};

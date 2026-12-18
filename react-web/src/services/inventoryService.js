import api from './api';

export const inventoryService = {
  getAll: () => api.get('/inventory'),
  getSummary: async () => {
    const [inventoryResponse, productsResponse] = await Promise.all([api.get('/inventory'), api.get('/products')]);
    const inventory = Array.from(inventoryResponse.data || []);
    const products = Array.from(productsResponse.data || []);
    const quantityByProduct = new Map(inventory.map((item) => [item.productId, Number(item.quantity || 0)]));
    const totalUnits = inventory.length
      ? inventory.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
      : products.reduce((sum, product) => sum + Number(product.quantity ?? product.stock ?? 0), 0);
    const inventoryValue = products.reduce((sum, product) => {
      const quantity = quantityByProduct.has(product.id) ? quantityByProduct.get(product.id) : Number(product.quantity ?? product.stock ?? 0);
      return sum + (Number(product.price || 0) * quantity);
    }, 0);
    const lowStock = products.filter((product) => {
      const quantity = quantityByProduct.has(product.id) ? quantityByProduct.get(product.id) : Number(product.quantity ?? product.stock ?? 0);
      return quantity <= Number(product.reorderLevel ?? 10);
    }).length;
    return { data: { totalProducts: products.length, inventoryItems: inventory.length || products.length, totalUnits, inventoryValue, lowStock } };
  },
  getMovements: () => api.get('/movements'),
  createMovement: (movement) => api.post('/movements', movement),
  adjustStock: (movement) => api.post('/inventory/adjust', movement),
  updateInventory: (id, inventory) => api.put(`/inventory/${id}`, inventory),
};

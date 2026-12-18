export const currency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export const getStockStatus = (quantity, reorderLevel = 10) => {
  if (Number(quantity) <= 0) return 'Out of stock';
  if (Number(quantity) <= Number(reorderLevel)) return 'Low stock';
  return 'In stock';
};

export const normalizeList = (data) =>
  Array.isArray(data) ? data : data?.items || data?.data || [];

export const validateRequired = (value, fieldName) =>
  String(value ?? '').trim() ? '' : `${fieldName} is required`;

export const validatePositiveNumber = (value, fieldName) =>
  Number(value) > 0 ? '' : `${fieldName} must be greater than zero`;

export const validateNonNegativeNumber = (value, fieldName) =>
  Number.isFinite(Number(value)) && Number(value) >= 0
    ? ''
    : `${fieldName} cannot be negative`;

export const validateSkuUnique = (sku, products, currentId) =>
  products.some(
    (product) =>
      String(product.sku).toLowerCase() === String(sku).toLowerCase() &&
      String(product.id) !== String(currentId ?? ''),
  )
    ? 'SKU must be unique'
    : '';

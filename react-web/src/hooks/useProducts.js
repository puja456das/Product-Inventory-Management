import { useCallback, useEffect, useState } from 'react';
import { productService } from '../services/productService';

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await productService.getAll();
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const createProduct = useCallback(async (product) => {
    const response = await productService.create(product);
    setProducts((current) => [...current, response.data]);
    return response.data;
  }, []);

  const updateProduct = useCallback(async (id, product) => {
    const response = await productService.update(id, product);
    setProducts((current) =>
      current.map((item) => (String(item.id) === String(id) ? response.data : item)),
    );
    return response.data;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    await productService.remove(id);
    setProducts((current) =>
      current.filter((item) => String(item.id) !== String(id)),
    );
  }, []);

  return {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  };
}
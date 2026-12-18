import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ScreenHeader from '../components/ScreenHeader';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function ProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [productResult, categoryResult] = await Promise.all([productService.getAll(), categoryService.getAll()]);
      setProducts(productResult.data || []);
      setCategories(categoryResult.data || []);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([productService.getAll(), categoryService.getAll()]).then(([productResult, categoryResult]) => {
      if (active) {
        setProducts(productResult.data || []);
        setCategories(categoryResult.data || []);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const remove = (item) => Alert.alert('Delete product?', item.name, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => { await productService.remove(item.id); load(); } },
  ]);

  const filtered = products.filter((item) => {
    const categoryName = categories.find((category) => String(category.id || category._id) === String(item.categoryId))?.name || '';
    const matchesSearch = `${item.name} ${item.sku} ${categoryName}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (!categoryFilter || String(item.categoryId) === String(categoryFilter));
  });

  return (
    <View style={styles.page}>
      <ScreenHeader title="Products" subtitle={`${filtered.length} items`} icon="cube-outline" action={<Pressable style={styles.add} onPress={() => navigation.navigate('ProductForm')}><Text style={styles.addText}>+ Add</Text></Pressable>} />
      <View style={styles.searchLabel}><Ionicons name="search-outline" size={18} color="#6366f1"/><Text style={styles.searchLabelText}>Product name</Text></View>
      <TextInput placeholder="Enter product name..." value={search} onChangeText={setSearch} style={styles.search} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        <Pressable onPress={() => setCategoryFilter('')} style={[styles.chip, !categoryFilter && styles.chipActive]}><Text style={[styles.chipText, !categoryFilter && styles.chipTextActive]}>All</Text></Pressable>
        {categories.map((category) => {
          const id = category.id || category._id;
          const active = String(categoryFilter) === String(id);
          return <Pressable key={id} onPress={() => setCategoryFilter(id)} style={[styles.chip, active && styles.chipActive]}><Text style={[styles.chipText, active && styles.chipTextActive]}>{category.name}</Text></Pressable>;
        })}
      </ScrollView>
      {loading ? <ActivityIndicator style={{ marginTop: 30 }} /> : (
        <FlatList data={filtered} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={<Text style={styles.empty}>No products found</Text>}
          renderItem={({ item }) => (
            <Pressable style={styles.row} onPress={() => navigation.navigate('ProductDetails', { id: item.id })}>
              <View style={styles.icon}><Text style={styles.iconText}>{item.name?.charAt(0)}</Text></View>
              <View style={{ flex: 1 }}><Text style={styles.name}>{item.name}</Text><Text style={styles.muted}>{item.sku}</Text><Text style={[styles.status, item.status === 'INACTIVE' && styles.statusInactive]}>{item.status || 'INACTIVE'}</Text></View>
              <View style={{ alignItems: 'flex-end' }}><Text style={styles.price}>₹{item.price}</Text><Pressable onPress={() => remove(item)}><Text style={styles.delete}>Delete</Text></Pressable></View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f8fafc', padding: 16 }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a' }, muted: { color: '#64748b', fontSize: 12, marginTop: 3 },
  add: { backgroundColor: '#4f46e5', borderRadius: 12, paddingHorizontal: 16, height: 42, justifyContent: 'center' }, addText: { color: '#fff', fontWeight: '800' },
  search: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, height: 46, paddingHorizontal: 14, marginBottom: 12 },
  searchLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 7 },
  searchLabelText: { color: '#475569', fontSize: 13, fontWeight: '700' },
  filters: { gap: 8, paddingBottom: 12 },
  chip: { borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
  chipText: { color: '#475569', fontWeight: '600' }, chipTextActive: { color: '#fff' },
  row: { backgroundColor: '#fff', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  icon: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center' }, iconText: { color: '#4f46e5', fontSize: 20, fontWeight: '800' },
  name: { fontWeight: '800', color: '#0f172a' }, price: { color: '#334155', fontWeight: '700' }, delete: { color: '#e11d48', fontSize: 12, marginTop: 5 },
  status: { alignSelf: 'flex-start', marginTop: 5, borderRadius: 999, backgroundColor: '#d1fae5', color: '#047857', fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3 },
  statusInactive: { backgroundColor: '#e2e8f0', color: '#475569' },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 40 },
});

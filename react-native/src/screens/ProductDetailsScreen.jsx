import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ScreenHeader from '../components/ScreenHeader';

export default function ProductDetailsScreen({ route, navigation }) {
  const [product, setProduct] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([productService.getById(route.params.id), categoryService.getAll()])
      .then(([productResult, categoryResult]) => {
        const data = productResult.data;
        setProduct(data);
        const categories = categoryResult.data || [];
        setCategoryName(categories.find((category) => String(category.id || category._id) === String(data.categoryId))?.name || '');
      })
      .finally(() => setLoading(false));
  }, [route.params.id]);

  const remove = () => Alert.alert('Delete product?', product.name, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => { await productService.remove(product.id); navigation.goBack(); } },
  ]);

  if (loading) return <View style={styles.center}><ActivityIndicator /></View>;
  if (!product) return <View style={styles.center}><Text>Product not found</Text></View>;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <ScreenHeader title="Product details" subtitle={product.sku} icon="cube-outline"/>
      <View style={styles.hero}>
        {product.image ? <Image source={{ uri: product.image }} style={styles.heroImage}/> : <Text style={styles.initial}>{product.name?.charAt(0)}</Text>}
      </View>
      <Text style={styles.title}>{product.name}</Text><Text style={styles.sku}>{product.sku}</Text>
      <View style={styles.grid}>
        <Info label="Price" value={`₹${product.price}`} /><Info label="Stock" value={`${product.quantity} pcs`} />
        <Info label="Category" value={categoryName || product.categoryId || 'Uncategorized'} /><Info label="Status" value={product.status} />
      </View>
      <Text style={styles.label}>Description</Text><Text style={styles.description}>{product.description || 'No description'}</Text>
      <Pressable style={styles.primary} onPress={() => navigation.navigate('ProductForm', { id: product.id })}><Text style={styles.primaryText}>Edit product</Text></Pressable>
      <Pressable style={styles.delete} onPress={remove}><Text style={styles.deleteText}>Delete product</Text></Pressable>
    </ScrollView>
  );
}

function Info({ label, value }) { return <View style={styles.info}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value}</Text></View>; }

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f8fafc' }, content: { padding: 20, paddingBottom: 40 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { height: 180, borderRadius: 24, backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center' }, initial: { fontSize: 64, color: '#4f46e5', fontWeight: '800' },
  heroImage: { width: '100%', height: '100%', borderRadius: 24, resizeMode: 'cover' },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a', marginTop: 18 }, sku: { color: '#64748b', marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 }, info: { width: '48%', backgroundColor: '#fff', borderRadius: 14, padding: 14 }, infoLabel: { color: '#94a3b8', fontSize: 12 }, infoValue: { color: '#0f172a', fontWeight: '800', marginTop: 5 },
  label: { fontWeight: '800', color: '#0f172a', marginTop: 22 }, description: { color: '#64748b', lineHeight: 22, marginTop: 7 },
  primary: { height: 48, borderRadius: 12, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginTop: 24 }, primaryText: { color: '#fff', fontWeight: '800' },
  delete: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#fecdd3', alignItems: 'center', justifyContent: 'center', marginTop: 10 }, deleteText: { color: '#e11d48', fontWeight: '700' },
});

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ScreenHeader from '../components/ScreenHeader';

const empty = { name: '', sku: '', categoryId: '', description: '', price: '', quantity: '', image: '', status: 'ACTIVE' };

export default function ProductFormScreen({ route, navigation }) {
  const id = route.params?.id;
  const [form, setForm] = useState(empty);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(id));

  useEffect(() => {
    categoryService.getAll().then((res) => setCategories(res.data || []));
    if (id) productService.getById(id).then((res) => setForm({ ...res.data, price: String(res.data.price), quantity: String(res.data.quantity) })).finally(() => setLoading(false));
  }, [id]);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const chooseImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) set('image', result.assets[0].uri);
  };

  const submit = async () => {
    setError('');
    if (!form.name.trim() || !form.sku.trim()) return setError('Product name and SKU are required');
    if (!categories.some((category) => category.id === form.categoryId)) return setError('Select a category');
    if (Number(form.price) <= 0) return setError('Price must be greater than zero');
    if (Number(form.quantity) < 0) return setError('Quantity cannot be negative');
    const payload = { ...form, price: Number(form.price), quantity: Number(form.quantity) };
    try {
      if (id) await productService.update(id, payload);
      else await productService.create({ ...payload, id: `PRD${Date.now()}` });
      navigation.navigate('Products');
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator /></View>;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.page} contentContainerStyle={styles.content}>
        <ScreenHeader title={id ? 'Edit product' : 'Add product'} subtitle="Complete the product information" icon="create-outline"/>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Field label="Product name" value={form.name} onChange={(v) => set('name', v)} />
        <Field label="SKU code" value={form.sku} onChange={(v) => set('sku', v)} />
        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>{categories.map((category) => <Pressable key={category.id} onPress={() => set('categoryId', category.id)} style={[styles.chip, form.categoryId === category.id && styles.chipActive]}><Text style={[styles.chipText, form.categoryId === category.id && styles.chipTextActive]}>{category.name}</Text></Pressable>)}</View>
        <Field label="Description" value={form.description} onChange={(v) => set('description', v)} multiline />
        <Text style={styles.label}>Product status</Text>
        <View style={styles.statusRow}>
          {['ACTIVE', 'INACTIVE'].map((status) => (
            <Pressable key={status} onPress={() => set('status', status)} style={[styles.statusChip, form.status === status && styles.statusChipActive]}>
              <Text style={[styles.statusText, form.status === status && styles.statusTextActive]}>{status}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Product image</Text>
        <Pressable style={styles.imagePicker} onPress={chooseImage}>
          {form.image ? <Image source={{ uri: form.image }} style={styles.preview}/> : <Text style={styles.imageText}>Choose image</Text>}
        </Pressable>
        <Field label="Price" value={form.price} onChange={(v) => set('price', v)} keyboardType="numeric" />
        <Field label="Available quantity" value={form.quantity} onChange={(v) => set('quantity', v)} keyboardType="numeric" />
        <Pressable style={styles.primary} onPress={submit}><Text style={styles.primaryText}>{id ? 'Save changes' : 'Create product'}</Text></Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange, multiline = false, keyboardType }) {
  return <><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChange} multiline={multiline} keyboardType={keyboardType} style={[styles.input, multiline && styles.textarea]} /></>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f8fafc' }, content: { padding: 20, paddingBottom: 50 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a', marginBottom: 18 }, error: { backgroundColor: '#fff1f2', color: '#be123c', padding: 12, borderRadius: 10, marginBottom: 12 },
  label: { color: '#334155', fontWeight: '700', marginBottom: 7, marginTop: 12 }, input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, height: 48, paddingHorizontal: 14 },
  textarea: { height: 90, paddingTop: 12, textAlignVertical: 'top' }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }, chipActive: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
  chipText: { color: '#475569' }, chipTextActive: { color: '#fff', fontWeight: '700' },
  statusRow: { flexDirection: 'row', gap: 8 },
  statusChip: { borderWidth: 1, borderColor: '#cbd5e1', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  statusChipActive: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
  statusText: { color: '#475569', fontWeight: '700' }, statusTextActive: { color: '#fff' },
  imagePicker: { height: 180, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: '#cbd5e1', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  preview: { width: '100%', height: '100%', resizeMode: 'cover' }, imageText: { color: '#64748b', fontWeight: '700' },
  primary: { height: 50, backgroundColor: '#4f46e5', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 24 }, primaryText: { color: '#fff', fontWeight: '800' },
});

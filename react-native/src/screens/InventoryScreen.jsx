import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import api from '../services/api';
import { inventoryService } from '../services/inventoryService';
import ScreenHeader from '../components/ScreenHeader';

export default function InventoryScreen() {
  const [inventory, setInventory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const load = async () => { setLoading(true); try { setInventory((await inventoryService.getAll()).data || []); } finally { setLoading(false); } };
  useEffect(() => {
    let active = true;
    inventoryService.getAll().then((response) => {
      if (active) setInventory(response.data || []);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const adjust = async (change) => {
    if (!selected || !quantity || Number(quantity) <= 0) return setMessage('Select a product and enter quantity');
    try {
      await api.post('/inventory/adjust', { productId: selected.productId, quantity: change * Number(quantity), type: change > 0 ? 'IN' : 'OUT' });
      setQuantity('');
      setMessage('Stock updated successfully');
      load();
    } catch (err) { setMessage(err.response?.data?.message || err.message); }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator /></View>;

  return (
    <View style={styles.page}>
      <ScreenHeader title="Inventory" subtitle="Monitor and adjust stock levels" icon="archive-outline"/>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <View style={styles.panel}>
        <Text style={styles.label}>Selected item</Text>
        <Text style={styles.selected}>{selected ? `${selected.sku} • ${selected.quantity} pcs` : 'Tap an inventory row below'}</Text>
        <TextInput value={quantity} onChangeText={setQuantity} keyboardType="numeric" placeholder="Quantity" style={styles.input} />
        <View style={styles.actions}><Pressable style={styles.out} onPress={() => adjust(-1)}><Text style={styles.outText}>Reduce</Text></Pressable><Pressable style={styles.in} onPress={() => adjust(1)}><Text style={styles.inText}>Add stock</Text></Pressable></View>
      </View>
      <FlatList data={inventory} keyExtractor={(item) => item.id} renderItem={({ item }) => (
        <Pressable onPress={() => setSelected(item)} style={[styles.row, selected?.id === item.id && styles.rowActive]}>
          <View><Text style={styles.sku}>{item.sku}</Text><Text style={styles.muted}>{item.productId}</Text></View>
          <Text style={[styles.quantity, Number(item.quantity) <= 10 && styles.low]}>{item.quantity} pcs</Text>
        </Pressable>
      )} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f8fafc', padding: 16 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a', marginBottom: 12 }, message: { backgroundColor: '#eef2ff', color: '#3730a3', padding: 10, borderRadius: 10, marginBottom: 10 },
  panel: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginBottom: 14 }, label: { color: '#94a3b8', fontSize: 12 }, selected: { color: '#0f172a', fontWeight: '800', marginVertical: 8 },
  input: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, height: 46, paddingHorizontal: 12 }, actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  out: { flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#fecdd3', alignItems: 'center', justifyContent: 'center' }, outText: { color: '#e11d48', fontWeight: '700' },
  in: { flex: 1, height: 44, borderRadius: 12, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center' }, inText: { color: '#fff', fontWeight: '700' },
  row: { backgroundColor: '#fff', borderRadius: 14, padding: 14, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, borderWidth: 1, borderColor: '#fff' }, rowActive: { borderColor: '#818cf8' },
  sku: { color: '#0f172a', fontWeight: '800' }, muted: { color: '#94a3b8', fontSize: 12, marginTop: 3 }, quantity: { color: '#4f46e5', fontWeight: '800' }, low: { color: '#e11d48' },
});

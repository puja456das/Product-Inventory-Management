import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { inventoryService } from '../services/inventoryService';
import { useAuth } from '../context/AuthContext';
import ScreenHeader from '../components/ScreenHeader';

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([productService.getAll(), categoryService.getAll(), inventoryService.getAll()])
      .then(([p, c, i]) => {
        setProducts(p.data || []);
        setCategories(c.data || []);
        setInventory(i.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color="#4f46e5" /></View>;

  const lowStock = inventory.filter((item) => Number(item.quantity) <= 10).length;
  const totalUnits = inventory.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const chartMax = Math.max(...inventory.map((item) => Number(item.quantity || 0)), 10);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <ScreenHeader title={`Hello, ${user?.name?.split(' ')[0] || 'Admin'}`} subtitle="Here is your inventory overview" icon="speedometer-outline" />

      <View style={styles.hero}>
        <View>
          <Text style={styles.heroLabel}>TOTAL STOCK</Text>
          <Text style={styles.heroValue}>{totalUnits}</Text>
          <Text style={styles.heroNote}>{lowStock > 0 ? `${lowStock} items need attention` : 'Stock levels healthy'}</Text>
        </View>
        <View style={styles.heroIcon}><Ionicons name="analytics-outline" size={30} color="#fff" /></View>
      </View>

      <View style={styles.grid}>
        <StatCard icon="cube-outline" label="Products" value={products.length} color="#4f46e5" background="#eef2ff" onPress={() => navigation.navigate('Products')} />
        <StatCard icon="pricetags-outline" label="Categories" value={categories.length} color="#0891b2" background="#ecfeff" onPress={() => navigation.navigate('Categories')} />
        <StatCard icon="layers-outline" label="Inventory" value={inventory.length} color="#059669" background="#ecfdf5" onPress={() => navigation.navigate('Inventory')} />
        <StatCard icon="alert-circle-outline" label="Low stock" value={lowStock} color="#e11d48" background="#fff1f2" onPress={() => navigation.navigate('Inventory')} />
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Stock overview</Text>
            <Text style={styles.cardSubtitle}>Units available by item</Text>
          </View>
          <View style={styles.legend}><View style={styles.legendDot} /><Text style={styles.legendText}>Stock</Text></View>
        </View>
        <View style={styles.chart}>
          {inventory.map((item, index) => {
            const product = products.find((p) => String(p.id) === String(item.productId));
            const height = Math.max(18, (Number(item.quantity || 0) / chartMax) * 110);
            const colors = ['#4f46e5', '#6366f1', '#818cf8', '#a5b4fc'];
            return (
              <View key={item.id || index} style={styles.barColumn}>
                <Text style={styles.barValue}>{item.quantity}</Text>
                <View style={[styles.barTrack, { height: 110 }]}>
                  <View style={[styles.bar, { height, backgroundColor: colors[index % colors.length] }]} />
                </View>
                <Text numberOfLines={1} style={styles.barLabel}>{product?.name || item.sku}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Category mix</Text>
            <Text style={styles.cardSubtitle}>Products by category</Text>
          </View>
        </View>
        {categories.map((category, index) => {
          const count = products.filter((p) => String(p.categoryId) === String(category.id)).length;
          const width = categories.length ? `${Math.max(8, (count / Math.max(products.length, 1)) * 100)}%` : '0%';
          return (
            <View style={styles.categoryRow} key={category.id || index}>
              <View style={styles.categoryNameWrap}><View style={[styles.categoryDot, { backgroundColor: ['#4f46e5', '#0891b2', '#f59e0b'][index % 3] }]} /><Text style={styles.categoryName}>{category.name}</Text></View>
              <View style={styles.categoryTrack}><View style={[styles.categoryFill, { width, backgroundColor: ['#4f46e5', '#0891b2', '#f59e0b'][index % 3] }]} /></View>
              <Text style={styles.categoryCount}>{count}</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.section}>Recent products</Text>
      {products.slice(0, 5).map((product) => (
        <Pressable key={product.id} style={styles.row} onPress={() => navigation.navigate('ProductDetails', { id: product.id })}>
          <View style={styles.productIcon}><Text style={styles.productInitial}>{product.name?.charAt(0)}</Text></View>
          <View style={{ flex: 1 }}><Text style={styles.rowTitle}>{product.name}</Text><Text style={styles.muted}>{product.sku}</Text></View>
          <View style={styles.qtyBadge}><Text style={styles.rowQty}>{product.quantity} pcs</Text></View>
          <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
        </Pressable>
      ))}
    </ScrollView>
  );
}

function StatCard({ icon, label, value, color, background, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: background }]}><Ionicons name={icon} size={20} color={color} /></View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, paddingBottom: 36 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  hero: { marginTop: 4, borderRadius: 22, padding: 20, backgroundColor: '#4f46e5', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', overflow: 'hidden' },
  heroLabel: { color: '#c7d2fe', fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  heroValue: { color: '#fff', fontSize: 38, fontWeight: '900', marginTop: 2 },
  heroNote: { color: '#e0e7ff', fontSize: 12, marginTop: 2 },
  heroIcon: { width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(255,255,255,.16)', alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  statCard: { width: '48.5%', backgroundColor: '#fff', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#eef2f7' },
  statIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { color: '#0f172a', fontSize: 25, fontWeight: '900' },
  statLabel: { color: '#64748b', fontSize: 12, marginTop: 1 },
  card: { backgroundColor: '#fff', borderRadius: 20, borderWidth: 1, borderColor: '#eef2f7', padding: 16, marginTop: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardTitle: { color: '#0f172a', fontSize: 16, fontWeight: '900' },
  cardSubtitle: { color: '#94a3b8', fontSize: 11, marginTop: 3 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4f46e5' },
  legendText: { color: '#64748b', fontSize: 11 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', minHeight: 150, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  barColumn: { width: 70, alignItems: 'center' },
  barValue: { color: '#475569', fontSize: 11, fontWeight: '800', marginBottom: 4 },
  barTrack: { width: 30, justifyContent: 'flex-end', backgroundColor: '#f1f5f9', borderRadius: 8, overflow: 'hidden' },
  bar: { width: '100%', borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  barLabel: { width: 68, color: '#64748b', fontSize: 10, textAlign: 'center', marginTop: 6, height: 20 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 },
  categoryNameWrap: { width: 92, flexDirection: 'row', alignItems: 'center', gap: 6 },
  categoryDot: { width: 8, height: 8, borderRadius: 4 },
  categoryName: { color: '#334155', fontSize: 12, fontWeight: '700' },
  categoryTrack: { flex: 1, height: 8, backgroundColor: '#f1f5f9', borderRadius: 4, overflow: 'hidden' },
  categoryFill: { height: '100%', borderRadius: 4 },
  categoryCount: { width: 24, textAlign: 'right', color: '#64748b', fontSize: 12, fontWeight: '800' },
  section: { color: '#0f172a', fontSize: 18, fontWeight: '900', marginTop: 22, marginBottom: 10 },
  row: { backgroundColor: '#fff', borderRadius: 16, padding: 12, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#eef2f7' },
  productIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center' },
  productInitial: { color: '#4f46e5', fontSize: 18, fontWeight: '900' },
  rowTitle: { color: '#0f172a', fontWeight: '800' },
  muted: { color: '#94a3b8', fontSize: 11, marginTop: 2 },
  qtyBadge: { backgroundColor: '#f1f5f9', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5 },
  rowQty: { color: '#4f46e5', fontWeight: '800', fontSize: 11 },
});

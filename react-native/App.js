import './global.css';
import React, { useRef, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import ProductFormScreen from './src/screens/ProductFormScreen';
import InventoryScreen from './src/screens/InventoryScreen';
import CategoriesScreen from './src/screens/CategoriesScreen';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { token, loading, logout, user } = useAuth();
  const navigationRef = useRef(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [routeName, setRouteName] = useState('Dashboard');

  if (loading) return null;

  if (!token) {
    return (
      <View style={[styles.appShell, Platform.OS === 'web' && styles.phoneShell]}>
        <StatusBar style="dark" />
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </View>
    );
  }

  const menu = [
    { name: 'Dashboard', label: 'Dashboard', icon: 'speedometer-outline' },
    { name: 'Products', label: 'Products', icon: 'cube-outline' },
    { name: 'Inventory', label: 'Inventory', icon: 'layers-outline' },
    { name: 'Categories', label: 'Categories', icon: 'pricetags-outline' },
  ];

  const navigate = (name) => {
    navigationRef.current?.navigate(name);
    setDrawerOpen(false);
  };

  const onStateChange = (state) => {
    const route = state?.routes?.[state.index];
    if (route?.name) setRouteName(route.name);
  };

  const syncRouteName = () => {
    const state = navigationRef.current?.getRootState();
    const route = state?.routes?.[state.index];
    if (route?.name) setRouteName(route.name);
  };

  return (
    <View style={[styles.appShell, Platform.OS === 'web' && styles.phoneShell]}>
      <StatusBar style="dark" />
      <View style={styles.appBar}>
        <Pressable accessibilityLabel="Open navigation menu" onPress={() => setDrawerOpen(true)} style={styles.menuButton}>
          <Ionicons name="menu-outline" size={26} color="#0f172a" />
        </Pressable>
        <Text style={styles.appBarTitle}>{routeName}</Text>
        <View style={styles.avatar}><Text style={styles.avatarText}>{(user?.name || 'A').charAt(0).toUpperCase()}</Text></View>
      </View>
      <View style={styles.navigator}>
        <NavigationContainer ref={navigationRef} onReady={syncRouteName} onStateChange={onStateChange}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Products" component={ProductsScreen} />
            <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} options={{ title: 'Product Details' }} />
            <Stack.Screen name="ProductForm" component={ProductFormScreen} options={{ title: 'Product' }} />
            <Stack.Screen name="Inventory" component={InventoryScreen} />
            <Stack.Screen name="Categories" component={CategoriesScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </View>
      {drawerOpen && (
        <View style={styles.drawerLayer}>
          <Pressable style={styles.drawerBackdrop} onPress={() => setDrawerOpen(false)} />
          <View style={styles.drawer}>
            <View style={styles.drawerBrand}>
              <View style={styles.brandIcon}><Ionicons name="cube-outline" size={24} color="#fff" /></View>
              <View><Text style={styles.brandName}>StockPilot</Text><Text style={styles.brandUser}>{user?.name || 'Administrator'}</Text></View>
              <Pressable onPress={() => setDrawerOpen(false)} style={styles.closeButton}><Ionicons name="close" size={22} color="#64748b" /></Pressable>
            </View>
            <Text style={styles.drawerSection}>MENU</Text>
            {menu.map((item) => {
              const active = routeName === item.name;
              return (
                <Pressable key={item.name} onPress={() => navigate(item.name)} style={[styles.drawerItem, active && styles.drawerItemActive]}>
                  <Ionicons name={item.icon} size={21} color={active ? '#4f46e5' : '#64748b'} />
                  <Text style={[styles.drawerItemText, active && styles.drawerItemTextActive]}>{item.label}</Text>
                </Pressable>
              );
            })}
            <View style={styles.drawerSpacer} />
            <Pressable onPress={logout} style={styles.signOut}>
              <Ionicons name="log-out-outline" size={21} color="#e11d48" />
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  appShell: { flex: 1, backgroundColor: '#f8fafc', overflow: 'hidden' },
  phoneShell: {
    alignSelf: 'center',
    width: 430,
    maxWidth: '100%',
    height: '100%',
    maxHeight: 900,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e2e8f0',
  },
  appBar: { height: 58, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: '#eef2f7' },
  menuButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  appBarTitle: { flex: 1, textAlign: 'center', color: '#0f172a', fontSize: 17, fontWeight: '800' },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#4f46e5', fontWeight: '800' },
  navigator: { flex: 1 },
  drawerLayer: { ...StyleSheet.absoluteFillObject, zIndex: 100 },
  drawerBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.35)' },
  drawer: { width: '82%', maxWidth: 330, height: '100%', backgroundColor: '#fff', paddingHorizontal: 18, paddingVertical: 18, shadowColor: '#0f172a', shadowOpacity: 0.2, shadowRadius: 20, elevation: 20 },
  drawerBrand: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  brandIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  brandName: { color: '#0f172a', fontSize: 17, fontWeight: '800' },
  brandUser: { color: '#94a3b8', fontSize: 11, marginTop: 2 },
  closeButton: { marginLeft: 'auto', width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  drawerSection: { color: '#94a3b8', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8 },
  drawerItem: { height: 48, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, marginBottom: 4 },
  drawerItemActive: { backgroundColor: '#eef2ff' },
  drawerItemText: { color: '#475569', fontWeight: '700' },
  drawerItemTextActive: { color: '#4f46e5' },
  drawerSpacer: { flex: 1 },
  signOut: { height: 48, borderTopWidth: 1, borderTopColor: '#eef2f7', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12 },
  signOutText: { color: '#e11d48', fontWeight: '800' },
});

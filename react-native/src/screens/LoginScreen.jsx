import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@stockpilot.com');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.hero}>
        <View style={styles.logo}><Ionicons name="cube-outline" size={30} color="#fff"/></View>
        <Text style={styles.brand}>StockPilot</Text>
        <Text style={styles.heroText}>Inventory, simplified.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to manage your inventory</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.label}>Email address</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="mail-outline" size={19} color="#94a3b8" />
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={styles.input} />
        </View>
        <Text style={styles.label}>Password</Text>
        <View style={styles.inputWrap}>
          <Ionicons name="lock-closed-outline" size={19} color="#94a3b8" />
          <TextInput value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
        </View>
        <Pressable onPress={submit} disabled={loading} style={[styles.button, loading && styles.disabled]}>
          {loading ? <ActivityIndicator color="#fff" /> : <><Text style={styles.buttonText}>Sign in</Text><Ionicons name="arrow-forward" size={19} color="#fff"/></>}
        </Pressable>
        <Text style={styles.demo}>Demo: admin@stockpilot.com</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#eef2ff', paddingHorizontal: 20, justifyContent: 'center' },
  hero: { alignItems: 'center', marginBottom: 22 },
  logo: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginBottom: 10, shadowColor: '#4f46e5', shadowOpacity: 0.3, shadowRadius: 12 },
  brand: { color: '#0f172a', fontSize: 25, fontWeight: '900' },
  heroText: { color: '#64748b', marginTop: 3 },
  card: { backgroundColor: '#fff', borderRadius: 26, padding: 24, shadowColor: '#0f172a', shadowOpacity: 0.08, shadowRadius: 20, elevation: 8 },
  title: { fontSize: 27, fontWeight: '900', color: '#0f172a' },
  subtitle: { color: '#64748b', marginTop: 5, marginBottom: 22 },
  label: { color: '#334155', fontWeight: '700', marginBottom: 8, marginTop: 10 },
  inputWrap: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 13, height: 50, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fbfdff' },
  input: { flex: 1, height: 48, paddingHorizontal: 10, color: '#0f172a' },
  button: { height: 52, borderRadius: 13, backgroundColor: '#4f46e5', justifyContent: 'center', alignItems: 'center', marginTop: 24, flexDirection: 'row', gap: 8 },
  disabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  demo: { color: '#94a3b8', fontSize: 11, textAlign: 'center', marginTop: 14 },
  error: { backgroundColor: '#fff1f2', color: '#be123c', padding: 12, borderRadius: 10, marginBottom: 8 },
});

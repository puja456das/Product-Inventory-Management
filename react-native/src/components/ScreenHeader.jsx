import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function ScreenHeader({ title, subtitle, icon = 'apps-outline', action }) {
  return (
    <View style={styles.header}>
      <View style={styles.icon}><Ionicons name={icon} size={22} color="#4f46e5"/></View>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  icon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#eef2ff', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  title: { fontSize: 25, fontWeight: '800', color: '#0f172a' },
  subtitle: { color: '#64748b', fontSize: 12, marginTop: 3 },
});

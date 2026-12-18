import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { categoryService } from '../services/categoryService';
import ScreenHeader from '../components/ScreenHeader';

export default function CategoriesScreen() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => { setLoading(true); try { setCategories((await categoryService.getAll()).data || []); } finally { setLoading(false); } };
  useEffect(() => {
    let active = true;
    categoryService.getAll().then((response) => {
      if (active) setCategories(response.data || []);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const remove = (category) => Alert.alert('Delete category?', category.name, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => { await categoryService.remove(category.id); load(); } },
  ]);

  const openEdit = (category) => {
    setEditing(category);
    setEditName(category.name || '');
    setEditDescription(category.description || '');
  };

  const saveEdit = async () => {
    if (!editing || !editName.trim()) return;
    setSaving(true);
    try {
      await categoryService.update(editing.id, {
        ...editing,
        name: editName.trim(),
        description: editDescription.trim(),
      });
      setEditing(null);
      await load();
    } catch (error) {
      Alert.alert('Update failed', error.message || 'Could not update category');
    } finally {
      setSaving(false);
    }
  };

  const filtered = categories.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <View style={styles.page}>
      <ScreenHeader title="Categories" subtitle={`${filtered.length} categories`} icon="pricetags-outline"/>
      <TextInput value={search} onChangeText={setSearch} placeholder="Search categories..." style={styles.search} />
      {loading ? <ActivityIndicator /> : (
        <FlatList data={filtered} keyExtractor={(item) => String(item.id)} ListEmptyComponent={<Text style={styles.empty}>No categories found</Text>} renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.icon}><Text style={styles.iconText}>{item.name.charAt(0)}</Text></View>
            <View style={{ flex: 1 }}><Text style={styles.name}>{item.name}</Text><Text style={styles.desc}>{item.description}</Text></View>
            <View style={styles.actions}>
              <Pressable accessibilityLabel={`Edit ${item.name}`} onPress={() => openEdit(item)} style={styles.editButton}><Ionicons name="pencil-outline" size={17} color="#4f46e5" /></Pressable>
              <Pressable accessibilityLabel={`Delete ${item.name}`} onPress={() => remove(item)} style={styles.deleteButton}><Ionicons name="trash-outline" size={17} color="#e11d48" /></Pressable>
            </View>
          </View>
        )} />
      )}
      <Modal visible={!!editing} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Edit category</Text>
                <Text style={styles.modalSubtitle}>Update category details</Text>
              </View>
              <Pressable onPress={() => setEditing(null)} style={styles.modalClose}><Ionicons name="close" size={21} color="#64748b" /></Pressable>
            </View>
            <Text style={styles.fieldLabel}>Category name</Text>
            <TextInput value={editName} onChangeText={setEditName} style={styles.field} placeholder="Category name" />
            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput value={editDescription} onChangeText={setEditDescription} style={[styles.field, styles.textArea]} placeholder="Description" multiline />
            <View style={styles.modalActions}>
              <Pressable onPress={() => setEditing(null)} style={styles.cancelButton}><Text style={styles.cancelText}>Cancel</Text></Pressable>
              <Pressable onPress={saveEdit} disabled={saving || !editName.trim()} style={[styles.saveButton, (saving || !editName.trim()) && styles.saveDisabled]}>
                <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save changes'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a', marginBottom: 14 },
  search: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, height: 46, paddingHorizontal: 14, marginBottom: 12 },
  row: { backgroundColor: '#fff', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  icon: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center' }, iconText: { color: '#4f46e5', fontWeight: '800', fontSize: 18 },
  name: { color: '#0f172a', fontWeight: '800' }, desc: { color: '#94a3b8', fontSize: 12, marginTop: 3 },
  actions: { flexDirection: 'row', gap: 6 },
  editButton: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center' },
  deleteButton: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#fff1f2', alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 40 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,.45)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#fff', borderRadius: 22, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 },
  modalTitle: { color: '#0f172a', fontSize: 20, fontWeight: '900' },
  modalSubtitle: { color: '#94a3b8', fontSize: 12, marginTop: 3 },
  modalClose: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { color: '#334155', fontSize: 12, fontWeight: '800', marginBottom: 7, marginTop: 8 },
  field: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, height: 46, paddingHorizontal: 13, backgroundColor: '#fff', color: '#0f172a' },
  textArea: { height: 82, paddingTop: 12 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  cancelButton: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: '#475569', fontWeight: '800' },
  saveButton: { flex: 1.4, height: 46, borderRadius: 12, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center' },
  saveDisabled: { opacity: 0.55 },
  saveText: { color: '#fff', fontWeight: '800' },
});

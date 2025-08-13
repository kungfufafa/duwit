import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useFinanceStore } from '../lib/store';
import { Category } from '../lib/types';

interface CategoryManagerProps {
  onClose?: () => void;
}

export default function CategoryManager({ onClose }: CategoryManagerProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    loadCategories,
  } = useFinanceStore();

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('expense');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense' as 'income' | 'expense',
    icon: 'folder-outline',
    color: '#3b82f6',
  });

  const predefinedIcons = [
    'restaurant-outline', 'car-outline', 'home-outline', 'medical-outline',
    'school-outline', 'shirt-outline', 'game-controller-outline', 'gift-outline',
    'airplane-outline', 'fitness-outline', 'phone-portrait-outline', 'card-outline',
    'briefcase-outline', 'wallet-outline', 'trending-up-outline', 'business-outline',
    'bag-outline', 'film-outline', 'heart-outline', 'library-outline',
    'musical-notes-outline', 'pizza-outline', 'storefront-outline', 'train-outline',
  ];

  const predefinedColors = [
    '#3b82f6', '#ef4444', '#22c55e', '#f59e0b',
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
    '#f97316', '#6366f1', '#14b8a6', '#f43f5e',
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await loadCategories();
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const filteredCategories = categories.filter(category => category.type === activeTab);

  const resetForm = () => {
    setFormData({
      name: '',
      type: activeTab,
      icon: 'folder-outline',
      color: '#3b82f6',
    });
    setEditingCategory(null);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Nama kategori tidak boleh kosong');
      return;
    }

    try {
      const categoryData = {
        name: formData.name.trim(),
        type: formData.type,
        icon: formData.icon,
        color: formData.color,
        isDefault: false,
      };

      if (editingCategory) {
        await updateCategory(editingCategory.id, categoryData);
      } else {
        await addCategory(categoryData);
      }

      setShowAddModal(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan kategori');
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      type: category.type,
      icon: category.icon,
      color: category.color,
    });
    setShowAddModal(true);
  };

  const handleDelete = (category: Category) => {
    Alert.alert(
      'Hapus Kategori',
      'Apakah Anda yakin ingin menghapus kategori ini? Transaksi yang menggunakan kategori ini akan terpengaruh.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteCategory(category.id),
        },
      ]
    );
  };

  const handleAddNew = () => {
    resetForm();
    setFormData(prev => ({ ...prev, type: activeTab }));
    setShowAddModal(true);
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {onClose && (
            <TouchableOpacity onPress={onClose} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={Colors[colorScheme].text} />
            </TouchableOpacity>
          )}
          <ThemedText type="title">Kategori</ThemedText>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddNew}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'expense' && styles.activeTab]}
          onPress={() => setActiveTab('expense')}
        >
          <Ionicons
            name="arrow-up-circle"
            size={20}
            color={activeTab === 'expense' ? 'white' : Colors[colorScheme ?? 'light'].tabIconDefault}
          />
          <ThemedText style={[styles.tabText, activeTab === 'expense' && styles.activeTabText]}>
            Pengeluaran
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'income' && styles.activeTab]}
          onPress={() => setActiveTab('income')}
        >
          <Ionicons
            name="arrow-down-circle"
            size={20}
            color={activeTab === 'income' ? 'white' : Colors[colorScheme ?? 'light'].tabIconDefault}
          />
          <ThemedText style={[styles.tabText, activeTab === 'income' && styles.activeTabText]}>
            Pemasukan
          </ThemedText>
        </TouchableOpacity>
      </View>

      {/* Categories List */}
      <ScrollView
        style={styles.categoriesList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {filteredCategories.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <Ionicons
              name="folder-outline"
              size={64}
              color={Colors[colorScheme ?? 'light'].tabIconDefault}
            />
            <ThemedText style={styles.emptyText}>
              Belum ada kategori {activeTab === 'income' ? 'pemasukan' : 'pengeluaran'}
            </ThemedText>
            <TouchableOpacity style={styles.emptyButton} onPress={handleAddNew}>
              <ThemedText style={styles.emptyButtonText}>Tambah Kategori</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        ) : (
          <View style={styles.categoriesGrid}>
            {filteredCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.categoryCard}
                onLongPress={() => handleEdit(category)}
              >
                <View style={styles.categoryHeader}>
                  <View style={[styles.categoryIcon, { backgroundColor: `${category.color}20` }]}>
                    <Ionicons
                      name={category.icon as keyof typeof Ionicons.glyphMap}
                      size={24}
                      color={category.color}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(category)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
                <ThemedText style={styles.categoryName}>{category.name}</ThemedText>
                <View style={[styles.categoryBadge, { backgroundColor: category.color }]}>
                  <ThemedText style={styles.categoryBadgeText}>
                    {category.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Add/Edit Category Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ThemedView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => {
              setShowAddModal(false);
              resetForm();
            }}>
              <ThemedText style={styles.cancelButton}>Batal</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">
              {editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
            </ThemedText>
            <TouchableOpacity onPress={handleSubmit}>
              <ThemedText style={styles.saveButton}>Simpan</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Category Name */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Nama Kategori</ThemedText>
              <TextInput
                style={[styles.input, { color: Colors[colorScheme ?? 'light'].text }]}
                placeholder="Masukkan nama kategori"
                placeholderTextColor={Colors[colorScheme ?? 'light'].tabIconDefault}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
              />
            </View>

            {/* Category Type */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Tipe Kategori</ThemedText>
              <View style={styles.typeSelector}>
                <TouchableOpacity
                  style={[styles.typeButton, formData.type === 'income' && styles.activeType]}
                  onPress={() => setFormData({ ...formData, type: 'income' })}
                >
                  <Ionicons
                    name="arrow-down-circle"
                    size={20}
                    color={formData.type === 'income' ? 'white' : Colors[colorScheme ?? 'light'].tabIconDefault}
                  />
                  <ThemedText style={[styles.typeText, formData.type === 'income' && styles.activeTypeText]}>
                    Pemasukan
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeButton, formData.type === 'expense' && styles.activeType]}
                  onPress={() => setFormData({ ...formData, type: 'expense' })}
                >
                  <Ionicons
                    name="arrow-up-circle"
                    size={20}
                    color={formData.type === 'expense' ? 'white' : Colors[colorScheme ?? 'light'].tabIconDefault}
                  />
                  <ThemedText style={[styles.typeText, formData.type === 'expense' && styles.activeTypeText]}>
                    Pengeluaran
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>

            {/* Icon Selector */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Ikon</ThemedText>
              <View style={styles.iconGrid}>
                {predefinedIcons.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[
                      styles.iconButton,
                      formData.icon === icon && styles.selectedIcon
                    ]}
                    onPress={() => setFormData({ ...formData, icon })}
                  >
                    <Ionicons
                      name={icon as keyof typeof Ionicons.glyphMap}
                      size={24}
                      color={formData.icon === icon ? 'white' : Colors[colorScheme ?? 'light'].tabIconDefault}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Color Selector */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Warna</ThemedText>
              <View style={styles.colorGrid}>
                {predefinedColors.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorButton,
                      { backgroundColor: color },
                      formData.color === color && styles.selectedColor
                    ]}
                    onPress={() => setFormData({ ...formData, color })}
                  >
                    {formData.color === color && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Preview */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Preview</ThemedText>
              <View style={styles.previewContainer}>
                <View style={[styles.previewIcon, { backgroundColor: `${formData.color}20` }]}>
                  <Ionicons
                    name={formData.icon as keyof typeof Ionicons.glyphMap}
                    size={32}
                    color={formData.color}
                  />
                </View>
                <View style={styles.previewText}>
                  <ThemedText style={styles.previewName}>
                    {formData.name || 'Nama Kategori'}
                  </ThemedText>
                  <View style={[styles.previewBadge, { backgroundColor: formData.color }]}>
                    <ThemedText style={styles.previewBadgeText}>
                      {formData.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </ThemedText>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  addButton: {
    backgroundColor: '#3b82f6',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  activeTab: {
    backgroundColor: '#3b82f6',
  },
  tabText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
  },
  activeTabText: {
    color: 'white',
  },
  categoriesList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    marginBottom: 24,
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    padding: 4,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  cancelButton: {
    color: '#ef4444',
    fontSize: 16,
  },
  saveButton: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  typeSelector: {
    flexDirection: 'row',
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  activeType: {
    backgroundColor: '#3b82f6',
  },
  typeText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
  },
  activeTypeText: {
    color: 'white',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedIcon: {
    backgroundColor: '#3b82f6',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedColor: {
    borderWidth: 3,
    borderColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  previewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
  },
  previewIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  previewText: {
    flex: 1,
  },
  previewName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  previewBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  previewBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
});
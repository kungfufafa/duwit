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
import { useFinanceStore } from '../../lib/store';
import { Transaction } from '../../lib/types';

export default function TransactionsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const {
    transactions,
    categories,
    assets,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    loadTransactions,
    loadCategories,
    loadAssets,
  } = useFinanceStore();

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    note: '',
    categoryId: '',
    assetId: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      loadTransactions(),
      loadCategories(),
      loadAssets(),
    ]);
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = (transaction.note || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || transaction.type === (filterType as 'income' | 'expense');
    return matchesSearch && matchesFilter;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const resetForm = () => {
    setFormData({
      type: 'expense',
      amount: '',
      note: '',
      categoryId: '',
      assetId: '',
      date: new Date().toISOString().split('T')[0],
    });
    setEditingTransaction(null);
  };

  const handleSubmit = async () => {
    if (!formData.amount || !formData.note || !formData.categoryId || !formData.assetId) {
      Alert.alert('Error', 'Mohon lengkapi semua field');
      return;
    }

    try {
      const transactionData = {
        type: formData.type,
        amount: parseFloat(formData.amount),
        note: formData.note,
        categoryId: formData.categoryId,
        assetId: formData.assetId,
        date: formData.date,
      };

      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, transactionData);
      } else {
        await addTransaction(transactionData);
      }

      setShowAddModal(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan transaksi');
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      type: transaction.type,
      amount: transaction.amount.toString(),
      note: transaction.note || '',
      categoryId: transaction.categoryId,
      assetId: transaction.assetId,
      date: transaction.date,
    });
    setShowAddModal(true);
  };

  const handleDelete = (transaction: Transaction) => {
    Alert.alert(
      'Hapus Transaksi',
      'Apakah Anda yakin ingin menghapus transaksi ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteTransaction(transaction.id),
        },
      ]
    );
  };

  const getTransactionIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    return type === 'income' ? 'arrow-down-circle' : 'arrow-up-circle';
  };

  const getTransactionColor = (type: 'income' | 'expense') => {
    return type === 'income' ? '#9AFF00' : '#ef4444';
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Unknown';
  };

  const getAssetName = (assetId: string) => {
    const asset = assets.find(a => a.id === assetId);
    return asset?.name || 'Unknown';
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>
          Riwayat Transaksi
        </ThemedText>
        <TouchableOpacity style={styles.exportButton}>
          <Ionicons name="document-outline" size={20} color={Colors[colorScheme].text} />
          <ThemedText style={styles.exportText}>Ekspor</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {/* Search Bar */}
      <ThemedView style={styles.searchContainer}>
        <View style={[
          styles.searchBox, 
          { 
            backgroundColor: colorScheme === 'dark' 
              ? 'rgba(255, 255, 255, 0.1)' 
              : 'rgba(0, 0, 0, 0.05)' 
          }
        ]}>
          <Ionicons
            name="search"
            size={20}
            color={Colors[colorScheme].tabIconDefault}
          />
          <TextInput
            style={[styles.searchInput, { color: Colors[colorScheme].text }]}
            placeholder="Cari transaksi..."
            placeholderTextColor={Colors[colorScheme].tabIconDefault}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </ThemedView>

      {/* Filter Tabs */}
      <ThemedView style={styles.filterTabs}>
        <TouchableOpacity 
          style={[
            styles.filterTab, 
            filterType === 'all' && styles.activeFilterTab
          ]}
          onPress={() => setFilterType('all')}
        >
          <ThemedText style={[
            styles.filterTabText, 
            filterType === 'all' && styles.activeFilterTabText
          ]}>
            Semua
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.filterTab,
            filterType === 'income' && styles.activeFilterTab
          ]}
          onPress={() => setFilterType('income')}
        >
          <ThemedText style={[
            styles.filterTabText,
            filterType === 'income' && styles.activeFilterTabText
          ]}>
            Pemasukan
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.filterTab,
            filterType === 'expense' && styles.activeFilterTab
          ]}
          onPress={() => setFilterType('expense')}
        >
          <ThemedText style={[
            styles.filterTabText,
            filterType === 'expense' && styles.activeFilterTabText
          ]}>
            Pengeluaran
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {/* Filter Dropdowns */}
      <ThemedView style={styles.filterDropdowns}>
        <TouchableOpacity style={[
          styles.filterDropdown, 
          { 
            backgroundColor: colorScheme === 'dark' 
              ? 'rgba(255, 255, 255, 0.1)' 
              : 'rgba(0, 0, 0, 0.05)' 
          }
        ]}>
          <ThemedText style={styles.dropdownText}>Semua</ThemedText>
          <Ionicons name="chevron-down" size={16} color={Colors[colorScheme].tabIconDefault} />
        </TouchableOpacity>
        <TouchableOpacity style={[
          styles.filterDropdown, 
          { 
            backgroundColor: colorScheme === 'dark' 
              ? 'rgba(255, 255, 255, 0.1)' 
              : 'rgba(0, 0, 0, 0.05)' 
          }
        ]}>
          <Ionicons name="calendar-outline" size={16} color={Colors[colorScheme].tabIconDefault} />
          <ThemedText style={styles.dropdownText}>Semua</ThemedText>
          <Ionicons name="chevron-down" size={16} color={Colors[colorScheme].tabIconDefault} />
        </TouchableOpacity>
        <TouchableOpacity style={[
          styles.filterDropdown, 
          { 
            backgroundColor: colorScheme === 'dark' 
              ? 'rgba(255, 255, 255, 0.1)' 
              : 'rgba(0, 0, 0, 0.05)' 
          }
        ]}>
          <ThemedText style={styles.dropdownText}>Terbaru</ThemedText>
          <Ionicons name="chevron-down" size={16} color={Colors[colorScheme].tabIconDefault} />
        </TouchableOpacity>
      </ThemedView>

      {/* Date Header */}
      <ThemedView style={styles.dateHeader}>
        <Ionicons name="calendar-outline" size={16} color={Colors[colorScheme].tabIconDefault} />
        <ThemedText style={[styles.dateText, { color: Colors[colorScheme].tabIconDefault }]}>
          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </ThemedText>
      </ThemedView>

      {/* Transactions List */}
      <ScrollView
        style={styles.transactionsList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {filteredTransactions.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <Ionicons
              name="receipt-outline"
              size={64}
              color={Colors[colorScheme].tabIconDefault}
            />
            <ThemedText style={styles.emptyText}>
              {searchQuery || filterType !== 'all' ? 'Tidak ada transaksi yang sesuai' : 'Belum ada transaksi'}
            </ThemedText>
          </ThemedView>
        ) : (
          filteredTransactions.map((transaction) => (
            <TouchableOpacity
              key={transaction.id}
              style={[
                styles.transactionItem,
                { 
                  backgroundColor: colorScheme === 'dark' 
                    ? 'rgba(255, 255, 255, 0.05)' 
                    : 'rgba(0, 0, 0, 0.02)' 
                }
              ]}
              onLongPress={() => handleEdit(transaction)}
            >
              <View style={styles.transactionLeft}>
                <View style={styles.transactionIconContainer}>
                  <Ionicons
                    name="cash"
                    size={20}
                    color="#ffffff"
                  />
                </View>
                <View style={styles.transactionDetails}>
                  <ThemedText style={styles.transactionTitle}>
                    {transaction.note || 'Transfer'}
                  </ThemedText>
                  <ThemedText style={[styles.transactionSubtitle, { color: Colors[colorScheme].tabIconDefault }]}>
                    Transfer se
                  </ThemedText>
                </View>
              </View>
              <View style={styles.transactionRight}>
                <ThemedText style={[
                  styles.transactionAmount,
                  { color: transaction.type === 'income' ? '#9AFF00' : Colors[colorScheme].text }
                ]}>
                  {transaction.type === 'income' ? '+' : ''}{formatCurrency(transaction.amount)}
                </ThemedText>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(transaction)}
                >
                  <Ionicons name="trash-outline" size={16} color={Colors[colorScheme].tabIconDefault} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        style={[styles.floatingAddButton, { backgroundColor: Colors[colorScheme].tint }]}
        onPress={() => setShowAddModal(true)}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>

      {/* Add/Edit Transaction Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ThemedView style={styles.modalContainer}>
          <ThemedView style={styles.modalHeader}>
            <TouchableOpacity onPress={() => {
              setShowAddModal(false);
              resetForm();
            }}>
              <ThemedText style={styles.cancelButton}>Batal</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">
              {editingTransaction ? 'Edit Transaksi' : 'Tambah Transaksi'}
            </ThemedText>
            <TouchableOpacity onPress={handleSubmit}>
              <ThemedText style={[styles.saveButton, { color: Colors[colorScheme].tint }]}>Simpan</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ScrollView style={styles.modalContent}>
            {/* Transaction Type */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Tipe Transaksi</ThemedText>
              <View style={styles.typeSelector}>
                <TouchableOpacity
                  style={[
                    styles.typeButton, 
                    formData.type === 'income' && { backgroundColor: Colors[colorScheme].tint }
                  ]}
                  onPress={() => setFormData({ ...formData, type: 'income' })}
                >
                  <ThemedText style={[
                    styles.typeText, 
                    formData.type === 'income' && styles.activeTypeText
                  ]}>
                    Pemasukan
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeButton, 
                    formData.type === 'expense' && { backgroundColor: Colors[colorScheme].tint }
                  ]}
                  onPress={() => setFormData({ ...formData, type: 'expense' })}
                >
                  <ThemedText style={[
                    styles.typeText, 
                    formData.type === 'expense' && styles.activeTypeText
                  ]}>
                    Pengeluaran
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </ThemedView>

            {/* Amount */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Jumlah</ThemedText>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    color: Colors[colorScheme].text,
                    borderColor: Colors[colorScheme].tabIconDefault + '30',
                    backgroundColor: Colors[colorScheme].background
                  }
                ]}
                placeholder="0"
                placeholderTextColor={Colors[colorScheme].tabIconDefault}
                value={formData.amount}
                onChangeText={(text) => setFormData({ ...formData, amount: text })}
                keyboardType="numeric"
              />
            </ThemedView>

            {/* Description */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Deskripsi</ThemedText>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    color: Colors[colorScheme].text,
                    borderColor: Colors[colorScheme].tabIconDefault + '30',
                    backgroundColor: Colors[colorScheme].background
                  }
                ]}
                placeholder="Masukkan deskripsi"
                placeholderTextColor={Colors[colorScheme].tabIconDefault}
                value={formData.note}
                onChangeText={(text) => setFormData({ ...formData, note: text })}
              />
            </ThemedView>

            {/* Category */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Kategori</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categorySelector}>
                  {categories
                    .filter(cat => cat.type === formData.type)
                    .map((category) => (
                      <TouchableOpacity
                        key={category.id}
                        style={[
                          styles.categoryButton,
                          {
                            backgroundColor: formData.categoryId === category.id 
                              ? Colors[colorScheme].tint 
                              : colorScheme === 'dark' 
                                ? 'rgba(255, 255, 255, 0.1)' 
                                : '#f3f4f6'
                          }
                        ]}
                        onPress={() => setFormData({ ...formData, categoryId: category.id })}
                      >
                        <ThemedText style={[
                          styles.categoryText,
                          formData.categoryId === category.id && styles.selectedCategoryText
                        ]}>
                          {category.name}
                        </ThemedText>
                      </TouchableOpacity>
                    ))
                  }
                </View>
              </ScrollView>
            </ThemedView>

            {/* Asset */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Aset/Dompet</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categorySelector}>
                  {assets.map((asset) => (
                    <TouchableOpacity
                      key={asset.id}
                      style={[
                        styles.categoryButton,
                        {
                          backgroundColor: formData.assetId === asset.id 
                            ? Colors[colorScheme].tint 
                            : colorScheme === 'dark' 
                              ? 'rgba(255, 255, 255, 0.1)' 
                              : '#f3f4f6'
                        }
                      ]}
                      onPress={() => setFormData({ ...formData, assetId: asset.id })}
                    >
                      <ThemedText style={[
                        styles.categoryText,
                        formData.assetId === asset.id && styles.selectedCategoryText
                      ]}>
                        {asset.name}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </ThemedView>

            {/* Date */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Tanggal</ThemedText>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    color: Colors[colorScheme].text,
                    borderColor: Colors[colorScheme].tabIconDefault + '30',
                    backgroundColor: Colors[colorScheme].background
                  }
                ]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors[colorScheme].tabIconDefault}
                value={formData.date}
                onChangeText={(text) => setFormData({ ...formData, date: text })}
              />
            </ThemedView>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exportText: {
    fontSize: 16,
    fontWeight: '500',
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  activeFilterTab: {
    backgroundColor: '#9AFF00',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  activeFilterTabText: {
    color: '#000000',
  },
  filterDropdowns: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  filterDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  dropdownText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '500',
  },
  transactionsList: {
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
    fontSize: 16,
    opacity: 0.6,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#9AFF00',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionSubtitle: {
    fontSize: 14,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  deleteButton: {
    padding: 4,
  },
  floatingAddButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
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
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  cancelButton: {
    color: '#ef4444',
    fontSize: 16,
  },
  saveButton: {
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
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 16,
    fontWeight: '500',
  },
  activeTypeText: {
    color: 'white',
  },
  categorySelector: {
    flexDirection: 'row',
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: 'white',
  },
});
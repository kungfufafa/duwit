import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useFinanceStore } from '@/lib/store';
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
    View
} from 'react-native';
import { Asset } from '../../lib/types';

export default function AssetsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const {
    assets,
    addAsset,
    updateAsset,
    deleteAsset,
    loadAssets,
  } = useFinanceStore();

  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'cash' as 'cash' | 'bank' | 'ewallet' | 'investment',
    initialBalance: '',
    icon: 'wallet-outline',
    color: '#007AFF',
  });

  const assetTypes = [
    { value: 'cash', label: 'Tunai', icon: 'wallet-outline' },
    { value: 'bank', label: 'Bank', icon: 'business-outline' },
    { value: 'ewallet', label: 'E-Wallet', icon: 'phone-portrait-outline' },
    { value: 'investment', label: 'Investasi', icon: 'trending-up-outline' },
  ];

  useEffect(() => {
    loadAssets();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAssets();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'cash',
      initialBalance: '',
      icon: 'wallet-outline',
      color: '#007AFF',
    });
    setEditingAsset(null);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Nama aset harus diisi');
      return;
    }

    const initialBalance = parseFloat(formData.initialBalance) || 0;

    try {
      if (editingAsset) {
        await updateAsset(editingAsset.id, {
          name: formData.name.trim(),
          type: formData.type,
          initialBalance,
          icon: formData.icon,
          color: formData.color,
        });
      } else {
        await addAsset({
          name: formData.name.trim(),
          type: formData.type,
          initialBalance,
          icon: formData.icon,
          color: formData.color,
        });
      }
      setShowAddModal(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan aset');
    }
  };

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setFormData({
      name: asset.name,
      type: asset.type,
      initialBalance: asset.initialBalance.toString(),
      icon: asset.icon,
      color: asset.color,
    });
    setShowAddModal(true);
  };

  const handleDelete = (asset: Asset) => {
    Alert.alert(
      'Hapus Aset',
      `Apakah Anda yakin ingin menghapus aset "${asset.name}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteAsset(asset.id),
        },
      ]
    );
  };

  const handleAddNew = () => {
    resetForm();
    setShowAddModal(true);
  };

  const getAssetIcon = (type: string) => {
    const assetType = assetTypes.find(t => t.value === type);
    return assetType?.icon || 'wallet-outline';
  };

  const getAssetTypeLabel = (type: string) => {
    const assetType = assetTypes.find(t => t.value === type);
    return assetType?.label || 'Lainnya';
  };

  const totalBalance = assets.reduce((sum, asset) => sum + asset.currentBalance, 0);

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>
          Aset & Dompet
        </ThemedText>
      </ThemedView>

      {/* Total Balance */}
      <View style={[styles.totalCard, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}>
        <ThemedText style={styles.totalLabel}>Total Saldo</ThemedText>
        <ThemedText style={styles.totalAmount}>{formatCurrency(totalBalance)}</ThemedText>
      </View>

      {/* Assets List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {assets.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <Ionicons
              name="wallet-outline"
              size={64}
              color={Colors[colorScheme ?? 'light'].tabIconDefault}
            />
            <ThemedText style={styles.emptyText}>Belum ada aset</ThemedText>
          </ThemedView>
        ) : (
          assets.map((asset) => {
            const currentBalance = asset.currentBalance;
            return (
              <View
                key={asset.id}
                style={[
                  styles.assetCard,
                  { 
                    backgroundColor: colorScheme === 'dark' 
                      ? 'rgba(255, 255, 255, 0.05)' 
                      : 'rgba(0, 0, 0, 0.02)' 
                  }
                ]}
              >
                <View style={styles.assetHeader}>
                  <View style={styles.assetInfo}>
                    <View style={[
                      styles.assetIcon,
                      { backgroundColor: Colors[colorScheme ?? 'light'].tint + '20' }
                    ]}>
                      <Ionicons
                        name={getAssetIcon(asset.type) as keyof typeof Ionicons.glyphMap}
                        size={24}
                        color={Colors[colorScheme ?? 'light'].tint}
                      />
                    </View>
                    <View style={styles.assetDetails}>
                      <ThemedText style={styles.assetName}>{asset.name}</ThemedText>
                      <ThemedText style={styles.assetType}>
                        {getAssetTypeLabel(asset.type)}
                      </ThemedText>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(asset)}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={20}
                      color={Colors[colorScheme ?? 'light'].tabIconDefault}
                    />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.assetBalance}>
                  <View style={styles.balanceInfo}>
                    <ThemedText style={styles.balanceLabel}>Saldo Awal</ThemedText>
                    <ThemedText style={styles.balanceAmount}>
                      {formatCurrency(asset.initialBalance)}
                    </ThemedText>
                  </View>
                  <View style={styles.balanceInfo}>
                    <ThemedText style={styles.balanceLabel}>Saldo Saat Ini</ThemedText>
                    <ThemedText style={[
                      styles.balanceAmount,
                      { color: currentBalance >= 0 ? '#10B981' : '#EF4444' }
                    ]}>
                      {formatCurrency(currentBalance)}
                    </ThemedText>
                  </View>
                </View>

                <TouchableOpacity
                  style={[
                    styles.editButton,
                    { backgroundColor: Colors[colorScheme ?? 'light'].tint + '10' }
                  ]}
                  onPress={() => handleEdit(asset)}
                >
                  <Ionicons
                    name="pencil-outline"
                    size={16}
                    color={Colors[colorScheme ?? 'light'].tint}
                  />
                  <ThemedText style={[
                    styles.editButtonText,
                    { color: Colors[colorScheme ?? 'light'].tint }
                  ]}>
                    Edit
                  </ThemedText>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        style={[styles.floatingAddButton, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}
        onPress={handleAddNew}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ThemedView style={styles.modalContainer}>
          <ThemedView style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <ThemedText style={styles.cancelButton}>Batal</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">
              {editingAsset ? 'Edit Aset' : 'Tambah Aset'}
            </ThemedText>
            <TouchableOpacity onPress={handleSubmit}>
              <ThemedText style={[styles.saveButton, { color: Colors[colorScheme ?? 'light'].tint }]}>
                Simpan
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ScrollView style={styles.modalContent}>
            {/* Name Input */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.inputLabel}>Nama Aset *</ThemedText>
              <TextInput
                style={[
                  styles.textInput,
                  { 
                    backgroundColor: Colors[colorScheme ?? 'light'].background,
                    borderColor: Colors[colorScheme ?? 'light'].tabIconDefault + '30',
                    color: Colors[colorScheme ?? 'light'].text,
                  }
                ]}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Masukkan nama aset"
                placeholderTextColor={Colors[colorScheme ?? 'light'].tabIconDefault}
              />
            </View>

            {/* Type Selection */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.inputLabel}>Tipe Aset</ThemedText>
              <View style={styles.typeGrid}>
                {assetTypes.map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.typeOption,
                      {
                        backgroundColor: formData.type === type.value
                          ? Colors[colorScheme ?? 'light'].tint + '20'
                          : Colors[colorScheme ?? 'light'].background,
                        borderColor: formData.type === type.value
                          ? Colors[colorScheme ?? 'light'].tint
                          : Colors[colorScheme ?? 'light'].tabIconDefault + '30',
                      }
                    ]}
                    onPress={() => setFormData({ ...formData, type: type.value as 'cash' | 'bank' | 'ewallet' | 'investment' })}
                  >
                    <Ionicons
                      name={type.icon as keyof typeof Ionicons.glyphMap}
                      size={24}
                      color={
                        formData.type === type.value
                          ? Colors[colorScheme ?? 'light'].tint
                          : Colors[colorScheme ?? 'light'].tabIconDefault
                      }
                    />
                    <ThemedText
                      style={[
                        styles.typeLabel,
                        {
                          color: formData.type === type.value
                            ? Colors[colorScheme ?? 'light'].tint
                            : Colors[colorScheme ?? 'light'].text,
                        }
                      ]}
                    >
                      {type.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Initial Balance Input */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.inputLabel}>Saldo Awal</ThemedText>
              <TextInput
                style={[
                  styles.textInput,
                  { 
                    backgroundColor: Colors[colorScheme ?? 'light'].background,
                    borderColor: Colors[colorScheme ?? 'light'].tabIconDefault + '30',
                    color: Colors[colorScheme ?? 'light'].text,
                  }
                ]}
                value={formData.initialBalance}
                onChangeText={(text) => setFormData({ ...formData, initialBalance: text })}
                placeholder="0"
                placeholderTextColor={Colors[colorScheme ?? 'light'].tabIconDefault}
                keyboardType="numeric"
              />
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  totalCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  scrollView: {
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
  assetCard: {
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
  },
  assetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  assetInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  assetIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  assetDetails: {
    flex: 1,
  },
  assetName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  assetType: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 2,
  },
  assetDescription: {
    fontSize: 12,
    opacity: 0.6,
  },
  deleteButton: {
    padding: 8,
  },
  assetBalance: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  balanceInfo: {
    flex: 1,
  },
  balanceLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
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
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  typeOption: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
    textAlign: 'center',
  },
});
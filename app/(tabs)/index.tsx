import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useFinanceStore } from '../../lib/store';

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const {
    transactions,
    assets,
    isLoading,
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    initializeApp,
    updateAsset,
    addTransaction
  } = useFinanceStore();

  const [refreshing, setRefreshing] = React.useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferAmount, setTransferAmount] = useState('');
  const [sourceAssetId, setSourceAssetId] = useState('');
  const [targetAssetId, setTargetAssetId] = useState('');
  const [balanceVisible, setBalanceVisible] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await initializeApp();
    setRefreshing(false);
  }, [initializeApp]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getTransactionIcon = (type: 'income' | 'expense') => {
    return type === 'income' ? 'arrow-down-circle' : 'arrow-up-circle';
  };

  const getTransactionColor = (type: 'income' | 'expense') => {
    return type === 'income' ? '#22c55e' : '#ef4444';
  };

  const handleTransfer = async () => {
    if (!sourceAssetId || !targetAssetId || !transferAmount) {
      Alert.alert('Error', 'Mohon lengkapi semua field');
      return;
    }

    if (sourceAssetId === targetAssetId) {
      Alert.alert('Error', 'Aset sumber dan tujuan tidak boleh sama');
      return;
    }

    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Jumlah transfer harus lebih dari 0');
      return;
    }

    const sourceAsset = assets.find(asset => asset.id === sourceAssetId);
    const targetAsset = assets.find(asset => asset.id === targetAssetId);

    if (!sourceAsset || !targetAsset) {
      Alert.alert('Error', 'Aset tidak ditemukan');
      return;
    }

    if (sourceAsset.currentBalance < amount) {
      Alert.alert('Error', 'Saldo aset sumber tidak mencukupi');
      return;
    }

    try {
      // Update saldo aset sumber (kurangi)
      await updateAsset(sourceAssetId, {
        ...sourceAsset,
        currentBalance: sourceAsset.currentBalance - amount
      });

      // Update saldo aset tujuan (tambah)
      await updateAsset(targetAssetId, {
        ...targetAsset,
        currentBalance: targetAsset.currentBalance + amount
      });

      // Catat transaksi transfer keluar
      await addTransaction({
        note: `Transfer ke ${targetAsset.name}`,
        amount: amount,
        type: 'expense',
        categoryId: 'cat_transport', // Use existing category
        assetId: sourceAssetId,
        date: new Date().toISOString().split('T')[0]
      });

      // Catat transaksi transfer masuk
      await addTransaction({
        note: `Transfer dari ${sourceAsset.name}`,
        amount: amount,
        type: 'income',
        categoryId: 'cat_salary', // Use existing category
        assetId: targetAssetId,
        date: new Date().toISOString().split('T')[0]
      });

      // Reset form dan tutup modal
      setTransferAmount('');
      setSourceAssetId('');
      setTargetAssetId('');
      setShowTransferModal(false);

      Alert.alert('Sukses', 'Transfer berhasil dilakukan');

      // Refresh data
      await initializeApp();
    } catch (error) {
      Alert.alert('Error', 'Gagal melakukan transfer');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header with Balance Card */}
        <ThemedView style={styles.header}>
          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <View style={styles.balanceHeader}>
              <ThemedText style={styles.balanceLabel}>Saldo Anda</ThemedText>
              <TouchableOpacity
                onPress={() => setBalanceVisible(!balanceVisible)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={balanceVisible ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color="#000000"
                />
              </TouchableOpacity>
            </View>
            <ThemedText style={styles.balanceAmount}>
              {balanceVisible ? formatCurrency(totalBalance || 0) : 'Rp ••••••••'}
            </ThemedText>
          </View>
        </ThemedView>

        {/* Quick Actions */}
        <ThemedView style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: Colors[colorScheme].tint }]}
            onPress={() => setShowTransferModal(true)}
          >
            <Ionicons name="swap-horizontal-outline" size={20} color="#ffffff" />
            <ThemedText style={styles.actionText}>Transfer</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: Colors[colorScheme].tint }]}
            onPress={() => router.push('/transactions')}
          >
            <Ionicons name="add" size={20} color="#ffffff" />
            <ThemedText style={styles.actionText}>Tambah</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {/* Transactions Section */}
        <ThemedView style={styles.transactionsSection}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Transaksi</ThemedText>
            <TouchableOpacity onPress={() => router.push('/transactions')}>
              <ThemedText style={[styles.seeAllText, { color: Colors[colorScheme].tint }]}>
                Lihat Semua
              </ThemedText>
            </TouchableOpacity>
          </View>

          {transactions.length === 0 ? (
            <ThemedView style={styles.emptyState}>
              <Ionicons
                name="receipt-outline"
                size={48}
                color={Colors[colorScheme].tabIconDefault}
              />
              <ThemedText style={styles.emptyText}>Belum ada transaksi</ThemedText>
            </ThemedView>
          ) : (
            transactions.slice(0, 5).map((transaction) => (
              <ThemedView key={transaction.id} style={[
                styles.transactionItem,
                {
                  backgroundColor: colorScheme === 'dark'
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'rgba(0, 0, 0, 0.02)'
                }
              ]}>
                <View style={styles.transactionLeft}>
                  <View style={[
                    styles.transactionIcon,
                    { backgroundColor: getTransactionColor(transaction.type) + '20' }
                  ]}>
                    <Ionicons
                      name="cash-outline"
                      size={20}
                      color={getTransactionColor(transaction.type)}
                    />
                  </View>
                  <View>
                    <ThemedText style={styles.transactionTitle}>
                      {transaction.note || 'Transfer'}
                    </ThemedText>
                    <ThemedText style={[styles.transactionSubtitle, { color: Colors[colorScheme].tabIconDefault }]}>
                      Transfer se
                    </ThemedText>
                  </View>
                </View>
                <ThemedText style={[
                  styles.transactionAmount,
                  { color: getTransactionColor(transaction.type) }
                ]}>
                  {transaction.type === 'income' ? '+' : ''}{formatCurrency(transaction.amount)}
                </ThemedText>
              </ThemedView>
            ))
          )}
        </ThemedView>
      </ScrollView>

      {/* Transfer Modal */}
      <Modal
        visible={showTransferModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTransferModal(false)}
      >
        <View style={styles.modalOverlay}>
          <ThemedView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText type="subtitle" style={styles.modalTitle}>Transfer Antar Aset</ThemedText>
              <TouchableOpacity onPress={() => setShowTransferModal(false)}>
                <Ionicons name="close" size={24} color={Colors[colorScheme].text} />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Aset Sumber</ThemedText>
              <TouchableOpacity
                style={[styles.picker, {
                  borderColor: Colors[colorScheme].tabIconDefault + '30',
                  backgroundColor: Colors[colorScheme].background
                }]}
                onPress={() => {
                  Alert.alert(
                    'Pilih Aset Sumber',
                    '',
                    assets.map(asset => ({
                      text: `${asset.name} (${formatCurrency(asset.currentBalance)})`,
                      onPress: () => setSourceAssetId(asset.id)
                    }))
                  );
                }}
              >
                <ThemedText style={styles.pickerText}>
                  {sourceAssetId ?
                    assets.find(a => a.id === sourceAssetId)?.name || 'Pilih Aset Sumber' :
                    'Pilih Aset Sumber'
                  }
                </ThemedText>
                <Ionicons name="chevron-down" size={20} color={Colors[colorScheme].tabIconDefault} />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Aset Tujuan</ThemedText>
              <TouchableOpacity
                style={[styles.picker, {
                  borderColor: Colors[colorScheme].tabIconDefault + '30',
                  backgroundColor: Colors[colorScheme].background
                }]}
                onPress={() => {
                  Alert.alert(
                    'Pilih Aset Tujuan',
                    '',
                    assets.filter(asset => asset.id !== sourceAssetId).map(asset => ({
                      text: `${asset.name} (${formatCurrency(asset.currentBalance)})`,
                      onPress: () => setTargetAssetId(asset.id)
                    }))
                  );
                }}
              >
                <ThemedText style={styles.pickerText}>
                  {targetAssetId ?
                    assets.find(a => a.id === targetAssetId)?.name || 'Pilih Aset Tujuan' :
                    'Pilih Aset Tujuan'
                  }
                </ThemedText>
                <Ionicons name="chevron-down" size={20} color={Colors[colorScheme].tabIconDefault} />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Jumlah Transfer</ThemedText>
              <TextInput
                style={[styles.input, {
                  borderColor: Colors[colorScheme].tabIconDefault + '30',
                  backgroundColor: Colors[colorScheme].background,
                  color: Colors[colorScheme].text
                }]}
                placeholder="Masukkan jumlah"
                placeholderTextColor={Colors[colorScheme].tabIconDefault}
                value={transferAmount}
                onChangeText={setTransferAmount}
                keyboardType="numeric"
              />
            </View>

            {sourceAssetId && (
              <ThemedText style={[styles.balanceInfo, { color: Colors[colorScheme].tabIconDefault }]}>
                Saldo tersedia: {formatCurrency(assets.find(a => a.id === sourceAssetId)?.currentBalance || 0)}
              </ThemedText>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setShowTransferModal(false)}
              >
                <ThemedText style={styles.cancelButtonText}>Batal</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.transferButton]}
                onPress={handleTransfer}
              >
                <ThemedText style={styles.transferButtonText}>Transfer</ThemedText>
              </TouchableOpacity>
            </View>
          </ThemedView>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },

  balanceCard: {
    backgroundColor: '#9AFF00',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  balanceLabel: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '500',
  },
  eyeButton: {
    padding: 4,
  },
  balanceAmount: {
    color: '#000000',
    fontSize: 32,
    fontWeight: 'bold',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
    borderRadius: 25,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  transactionsSection: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    opacity: 0.6,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionSubtitle: {
    fontSize: 14,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  pickerText: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  balanceInfo: {
    fontSize: 12,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontWeight: '600',
  },
  transferButton: {
    backgroundColor: '#10b981',
  },
  transferButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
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
    View,
} from 'react-native';
import { Budget } from '../../lib/types';

export default function BudgetsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const {
    budgets,
    categories,
    transactions,
    addBudget,
    updateBudget,
    deleteBudget,
    loadBudgets,
    loadCategories,
    loadTransactions,
  } = useFinanceStore();

  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    categoryId: '',
    period: 'monthly' as 'monthly' | 'weekly' | 'yearly',
  });

  const periods = [
    { value: 'weekly', label: 'Mingguan', icon: 'calendar-outline' },
    { value: 'monthly', label: 'Bulanan', icon: 'calendar' },
    { value: 'yearly', label: 'Tahunan', icon: 'calendar-sharp' },
  ];

  useEffect(() => {
    loadBudgets();
    loadCategories();
    loadTransactions();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadBudgets(), loadCategories(), loadTransactions()]);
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
      amount: '',
      categoryId: '',
      period: 'monthly',
    });
    setEditingBudget(null);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.amount || !formData.categoryId) {
      Alert.alert('Error', 'Mohon lengkapi semua field yang diperlukan');
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Jumlah budget harus berupa angka positif');
      return;
    }

    try {
      if (editingBudget) {
        await updateBudget(editingBudget.id, {
          name: formData.name.trim(),
          amount,
          categoryId: formData.categoryId,
          period: formData.period,
        });
      } else {
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();
        
        await addBudget({
          name: formData.name.trim(),
          amount,
          categoryId: formData.categoryId,
          period: formData.period,
          startDate,
          endDate,
          isActive: true,
        });
      }
      setShowAddModal(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan budget');
    }
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setFormData({
      name: budget.name,
      amount: budget.amount.toString(),
      categoryId: budget.categoryId || '',
      period: budget.period as 'monthly' | 'weekly' | 'yearly',
    });
    setShowAddModal(true);
  };

  const handleDelete = (budget: Budget) => {
    Alert.alert(
      'Hapus Budget',
      `Apakah Anda yakin ingin menghapus budget "${budget.name}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteBudget(budget.id),
        },
      ]
    );
  };

  const handleAddNew = () => {
    resetForm();
    setShowAddModal(true);
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Kategori tidak ditemukan';
  };

  const getPeriodLabel = (period: string) => {
    const periodData = periods.find(p => p.value === period);
    return periodData?.label || period;
  };

  const getPeriodIcon = (period: string) => {
    const periodData = periods.find(p => p.value === period);
    return periodData?.icon || 'calendar-outline';
  };

  const getBudgetProgress = (budget: Budget) => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date;

    switch (budget.period) {
      case 'weekly':
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        startDate = startOfWeek;
        endDate = new Date(startOfWeek);
        endDate.setDate(startOfWeek.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        break;
      default: // monthly
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
    }

    const spent = transactions
      .filter(t => 
        t.type === 'expense' &&
        t.categoryId === budget.categoryId &&
        new Date(t.date) >= startDate &&
        new Date(t.date) <= endDate
      )
      .reduce((sum, t) => sum + t.amount, 0);

    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
    const remaining = budget.amount - spent;

    return {
      spent,
      remaining,
      percentage: Math.min(percentage, 100),
      isOverBudget: spent > budget.amount,
    };
  };

  const getProgressColor = (progress: ReturnType<typeof getBudgetProgress>) => {
    if (progress.isOverBudget) return '#ef4444';
    if (progress.percentage >= 80) return '#f59e0b';
    if (progress.percentage >= 60) return '#eab308';
    return '#10b981';
  };

  const expenseCategories = categories.filter(c => c.type === 'expense');

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText style={styles.title}>
          Budget
        </ThemedText>
      </View>

      {/* Budget List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {budgets.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <Ionicons
              name="wallet-outline"
              size={64}
              color={Colors[colorScheme ?? 'light'].tabIconDefault}
            />
            <ThemedText style={styles.emptyText}>Belum ada budget</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              Tambahkan budget untuk mengontrol pengeluaran Anda
            </ThemedText>
          </ThemedView>
        ) : (
          budgets.map((budget) => {
            const progress = getBudgetProgress(budget);
            const progressColor = getProgressColor(progress);

            return (
              <View 
                key={budget.id} 
                style={[
                  styles.budgetCard,
                  { 
                    backgroundColor: colorScheme === 'dark' 
                      ? 'rgba(255, 255, 255, 0.05)' 
                      : 'rgba(0, 0, 0, 0.02)' 
                  }
                ]}
              >
                <View style={styles.budgetHeader}>
                  <View style={styles.budgetInfo}>
                    <ThemedText style={styles.budgetName}>{budget.name}</ThemedText>
                    <View style={styles.budgetMeta}>
                      <Ionicons
                        name={getPeriodIcon(budget.period) as keyof typeof Ionicons.glyphMap}
                        size={14}
                        color={Colors[colorScheme ?? 'light'].tabIconDefault}
                      />
                      <ThemedText style={styles.budgetPeriod}>
                        {getPeriodLabel(budget.period)}
                      </ThemedText>
                      <ThemedText style={styles.budgetCategory}>
                        • {getCategoryName(budget.categoryId || '')}
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.budgetActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEdit(budget)}
                    >
                      <Ionicons
                        name="pencil"
                        size={18}
                        color={Colors[colorScheme ?? 'light'].tint}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDelete(budget)}
                    >
                      <Ionicons name="trash" size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Progress Bar */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${progress.percentage}%`,
                          backgroundColor: progressColor,
                        },
                      ]}
                    />
                  </View>
                  <ThemedText style={[styles.progressText, { color: progressColor }]}>
                    {progress.percentage.toFixed(1)}%
                  </ThemedText>
                </View>

                {/* Budget Details */}
                <View style={styles.budgetDetails}>
                  <View style={styles.budgetDetailItem}>
                    <ThemedText style={styles.budgetDetailLabel}>Terpakai</ThemedText>
                    <ThemedText style={[styles.budgetDetailValue, { color: progressColor }]}>
                      {formatCurrency(progress.spent)}
                    </ThemedText>
                  </View>
                  <View style={styles.budgetDetailItem}>
                    <ThemedText style={styles.budgetDetailLabel}>Sisa</ThemedText>
                    <ThemedText
                      style={[
                        styles.budgetDetailValue,
                        { color: progress.remaining >= 0 ? '#10b981' : '#ef4444' },
                      ]}
                    >
                      {formatCurrency(progress.remaining)}
                    </ThemedText>
                  </View>
                  <View style={styles.budgetDetailItem}>
                    <ThemedText style={styles.budgetDetailLabel}>Total</ThemedText>
                    <ThemedText style={styles.budgetDetailValue}>
                      {formatCurrency(budget.amount)}
                    </ThemedText>
                  </View>
                </View>

                {progress.isOverBudget && (
                  <View style={styles.warningContainer}>
                    <Ionicons name="warning" size={16} color="#ef4444" />
                    <ThemedText style={styles.warningText}>
                      Budget terlampaui sebesar {formatCurrency(progress.spent - budget.amount)}
                    </ThemedText>
                  </View>
                )}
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
            <TouchableOpacity onPress={() => {
              setShowAddModal(false);
              resetForm();
            }}>
              <ThemedText style={styles.cancelButton}>Batal</ThemedText>
            </TouchableOpacity>
            <ThemedText style={styles.modalTitle}>
              {editingBudget ? 'Edit Budget' : 'Tambah Budget'}
            </ThemedText>
            <TouchableOpacity onPress={handleSubmit}>
              <ThemedText style={[styles.saveButton, { color: Colors[colorScheme ?? 'light'].tint }]}>
                Simpan
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ScrollView style={styles.modalContent}>
            {/* Name Input */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Nama Budget *</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { 
                    backgroundColor: Colors[colorScheme ?? 'light'].background,
                    borderColor: Colors[colorScheme ?? 'light'].tabIconDefault + '30',
                    color: Colors[colorScheme ?? 'light'].text,
                  }
                ]}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Masukkan nama budget"
                placeholderTextColor={Colors[colorScheme ?? 'light'].tabIconDefault}
              />
            </ThemedView>

            {/* Amount Input */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Jumlah Budget</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: Colors[colorScheme ?? 'light'].background,
                    borderColor: Colors[colorScheme ?? 'light'].tabIconDefault + '30',
                    color: Colors[colorScheme ?? 'light'].text,
                  },
                ]}
                value={formData.amount}
                onChangeText={(text) => setFormData({ ...formData, amount: text })}
                placeholder="0"
                placeholderTextColor={Colors[colorScheme ?? 'light'].tabIconDefault}
                keyboardType="numeric"
              />
            </ThemedView>

            {/* Category Selection */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Kategori</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categorySelector}>
                  {expenseCategories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryButton,
                        {
                          backgroundColor:
                            formData.categoryId === category.id
                              ? Colors[colorScheme ?? 'light'].tint
                              : colorScheme === 'dark' 
                                ? 'rgba(255, 255, 255, 0.1)' 
                                : '#f3f4f6',
                        },
                      ]}
                      onPress={() => setFormData({ ...formData, categoryId: category.id })}
                    >
                      <Ionicons
                        name={category.icon as keyof typeof Ionicons.glyphMap}
                        size={20}
                        color={
                          formData.categoryId === category.id
                            ? 'white'
                            : Colors[colorScheme ?? 'light'].text
                        }
                      />
                      <ThemedText
                        style={[
                          styles.categoryText,
                          formData.categoryId === category.id && styles.selectedCategoryText
                        ]}
                      >
                        {category.name}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </ThemedView>

            {/* Period Selection */}
            <ThemedView style={styles.formGroup}>
              <ThemedText style={styles.label}>Periode</ThemedText>
              <View style={styles.periodList}>
                {periods.map((period) => (
                  <TouchableOpacity
                    key={period.value}
                    style={[
                      styles.periodItem,
                      {
                        backgroundColor:
                          formData.period === period.value
                            ? Colors[colorScheme ?? 'light'].tint
                            : colorScheme === 'dark' 
                              ? 'rgba(255, 255, 255, 0.1)' 
                              : '#f3f4f6',
                      },
                    ]}
                    onPress={() => setFormData({ ...formData, period: period.value as 'monthly' | 'weekly' | 'yearly' })}
                  >
                    <Ionicons
                      name={period.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color={
                        formData.period === period.value
                          ? 'white'
                          : Colors[colorScheme ?? 'light'].text
                      }
                    />
                    <ThemedText
                      style={[
                        styles.periodItemText,
                        {
                          color:
                            formData.period === period.value
                              ? 'white'
                              : Colors[colorScheme ?? 'light'].text,
                        },
                      ]}
                    >
                      {period.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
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
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    paddingHorizontal: 40,
  },
  budgetCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  budgetMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  budgetPeriod: {
    fontSize: 12,
    opacity: 0.6,
  },
  budgetCategory: {
    fontSize: 12,
    opacity: 0.6,
  },
  budgetActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
  budgetDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  budgetDetailItem: {
    alignItems: 'center',
  },
  budgetDetailLabel: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 2,
  },
  budgetDetailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 6,
    gap: 6,
  },
  warningText: {
    fontSize: 12,
    color: '#ef4444',
    flex: 1,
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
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
  categorySelector: {
    flexDirection: 'row',
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    gap: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: 'white',
  },
  periodList: {
    flexDirection: 'row',
    gap: 8,
  },
  periodItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  periodItemText: {
    fontSize: 14,
    fontWeight: '500',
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
});
import CategoryManager from '@/components/CategoryManager';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useFinanceStore } from '@/lib/store';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    Share,
    StyleSheet,
    Switch,
    TouchableOpacity,
    View,
} from 'react-native';

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const {
    transactions,
    categories,
    assets,
    budgets,
    theme,
    currency,
    loadTransactions,
    loadCategories,
    loadAssets,
    loadBudgets,
    loadSettings,
    updateSettings,
    clearAllData,
    importData,
  } = useFinanceStore();

  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);







  const exportData = async () => {
    setIsExporting(true);
    try {
      // Load all data
      await Promise.all([
        loadTransactions(),
        loadCategories(),
        loadAssets(),
        loadBudgets(),
      ]);

      const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        data: {
          transactions,
          categories,
          assets,
          budgets,
          settings: {
            theme,
            currency,
          },
        },
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      const fileName = `duwit_backup_${new Date().toISOString().split('T')[0]}.json`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, jsonString);

      // Share the file
      await Share.share({
        url: fileUri,
        title: 'Export Data Keuangan',
      });

      Alert.alert('Berhasil', 'Data berhasil diekspor');
    } catch (error) {
      Alert.alert('Error', 'Gagal mengekspor data');
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const importDataFromFile = async () => {
    setIsImporting(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri);
        const importedData = JSON.parse(fileContent);

        // Validate data structure
        if (!importedData.data || !importedData.version) {
          throw new Error('Format file tidak valid');
        }

        Alert.alert(
          'Konfirmasi Import',
          'Import data akan mengganti semua data yang ada. Apakah Anda yakin?',
          [
            { text: 'Batal', style: 'cancel' },
            {
              text: 'Import',
              style: 'destructive',
              onPress: async () => {
                try {
                  await importData(importedData.data);
                  Alert.alert('Berhasil', 'Data berhasil diimpor');
                } catch (error) {
                  Alert.alert('Error', 'Gagal mengimpor data');
                }
              },
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal membaca file');
      console.error('Import error:', error);
    } finally {
      setIsImporting(false);
    }
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Hapus Semua Data',
      'Apakah Anda yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              Alert.alert('Berhasil', 'Semua data berhasil dihapus');
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus data');
            }
          },
        },
      ]
    );
  };

  const settingsItems = [
    {
      title: 'Manajemen',
      items: [
        {
          icon: 'grid-outline',
          title: 'Kategori',
          subtitle: 'Kelola kategori pemasukan dan pengeluaran',
          type: 'button' as const,
          onPress: () => setShowCategoryManager(true),
        },
      ],
    },
    {
      title: 'Data',
      items: [
        {
          icon: 'download-outline',
          title: 'Export Data',
          subtitle: 'Simpan data ke file',
          type: 'button' as const,
          onPress: exportData,
          loading: isExporting,
        },
        {
          icon: 'cloud-upload-outline',
          title: 'Import Data',
          subtitle: 'Muat data dari file',
          type: 'button' as const,
          onPress: importDataFromFile,
          loading: isImporting,
        },
        {
          icon: 'trash-outline',
          title: 'Hapus Semua Data',
          subtitle: 'Hapus semua transaksi, kategori, dan aset',
          type: 'button' as const,
          onPress: handleClearAllData,
          destructive: true,
        },
      ],
    },
    {
      title: 'Tentang',
      items: [
        {
          icon: 'information-circle-outline',
          title: 'Versi Aplikasi',
          subtitle: '1.0.0',
          type: 'info' as const,
        },
        {
          icon: 'code-outline',
          title: 'Dibuat dengan',
          subtitle: 'React Native & Expo',
          type: 'info' as const,
        },
      ],
    },
  ];

  interface SettingItem {
    icon: string;
    title: string;
    subtitle: string;
    type: 'switch' | 'button' | 'info';
    value?: boolean;
    onToggle?: (value: boolean) => void;
    onPress?: () => void;
    disabled?: boolean;
    loading?: boolean;
    destructive?: boolean;
  }

  const renderSettingItem = (item: SettingItem) => {
    return (
      <TouchableOpacity
        key={item.title}
        style={[
          styles.settingItem,
          {
            opacity: item.disabled ? 0.5 : 1,
          },
        ]}
        onPress={item.type === 'button' ? item.onPress : undefined}
        disabled={item.disabled || item.loading}
      >
        <View style={styles.settingItemLeft}>
          <View
            style={[
              styles.settingIcon,
              {
                backgroundColor: item.destructive
                  ? 'rgba(239, 68, 68, 0.1)'
                  : colorScheme === 'dark' 
                    ? 'rgba(154, 255, 0, 0.1)' 
                    : 'rgba(154, 255, 0, 0.1)',
              },
            ]}
          >
            <Ionicons
              name={item.icon as keyof typeof Ionicons.glyphMap}
              size={20}
              color={item.destructive ? '#ef4444' : '#9AFF00'}
            />
          </View>
          <View style={styles.settingContent}>
            <ThemedText style={styles.settingTitle}>{item.title}</ThemedText>
            <ThemedText style={styles.settingSubtitle}>{item.subtitle}</ThemedText>
          </View>
        </View>
        <View style={styles.settingItemRight}>
          {item.type === 'switch' && (
            <Switch
              value={item.value}
              onValueChange={item.onToggle}
              trackColor={{
                false: Colors[colorScheme ?? 'light'].tabIconDefault,
                true: '#9AFF00',
              }}
              thumbColor={item.value ? 'white' : 'white'}
              disabled={item.disabled}
            />
          )}
          {item.type === 'button' && (
            <Ionicons
              name={item.loading ? 'hourglass' : 'chevron-forward'}
              size={20}
              color={Colors[colorScheme ?? 'light'].tabIconDefault}
            />
          )}
          {item.type === 'info' && (
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={Colors[colorScheme ?? 'light'].tabIconDefault}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText style={styles.title}>
          Pengaturan
        </ThemedText>
      </View>

      {/* Settings List */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {settingsItems.map((section) => (
          <View key={section.title} style={styles.section}>
            <ThemedText style={styles.sectionTitle}>{section.title}</ThemedText>
            <View
              style={[
                styles.sectionContent,
                { 
                  backgroundColor: colorScheme === 'dark' 
                    ? 'rgba(255, 255, 255, 0.05)' 
                    : 'rgba(0, 0, 0, 0.02)' 
                },
              ]}
            >
              {section.items.map((item, index) => (
                <View key={item.title}>
                  {renderSettingItem(item)}
                  {index < section.items.length - 1 && (
                    <View
                      style={[
                        styles.separator,
                        {
                          backgroundColor: Colors[colorScheme ?? 'light'].tabIconDefault,
                        },
                      ]}
                    />
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Category Manager Modal */}
      <Modal
        visible={showCategoryManager}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <CategoryManager onClose={() => setShowCategoryManager(false)} />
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    opacity: 0.8,
  },
  sectionContent: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 44,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    opacity: 0.6,
  },
  settingItemRight: {
    marginLeft: 12,
    minWidth: 24,
    minHeight: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  separator: {
    height: 0.5,
    marginLeft: 72,
    opacity: 0.2,
  },
});
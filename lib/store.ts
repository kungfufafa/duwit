import { create } from 'zustand';
import { databaseService } from './database';
import { Asset, Budget, Category, Transaction } from './types';

interface AppState {
  // Data states
  transactions: Transaction[];
  categories: Category[];
  assets: Asset[];
  budgets: Budget[];
  
  // UI states
  isLoading: boolean;
  theme: 'light' | 'dark' | 'auto';
  currency: string;
  

  
  // Summary data
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  
  // Actions
  initializeApp: () => Promise<void>;
  
  // Transaction actions
  loadTransactions: () => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  
  // Category actions
  loadCategories: () => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, data: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  
  // Asset actions
  loadAssets: () => Promise<void>;
  addAsset: (asset: Omit<Asset, 'id' | 'currentBalance'>) => Promise<void>;
  updateAsset: (id: string, updates: Partial<Asset>) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;
  
  // Budget actions
  loadBudgets: () => Promise<void>;
  addBudget: (budget: Omit<Budget, 'id'>) => Promise<void>;
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  
  // Settings actions
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<{ theme: 'light' | 'dark' | 'auto'; currency: string; }>) => Promise<void>;
  updateTheme: (theme: 'light' | 'dark' | 'auto') => Promise<void>;
  updateCurrency: (currency: string) => Promise<void>;
  
  // Summary actions
  updateSummaryData: () => Promise<void>;
  
  // Data management actions
  clearAllData: () => Promise<void>;
  importData: (data: any) => Promise<void>;
  exportData: () => Promise<any>;
  

}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial states
  // Initial states
  transactions: [],
  categories: [],
  assets: [],
  budgets: [],
  
  isLoading: false,
  theme: 'auto',
  currency: 'IDR',
  

  
  totalBalance: 0,
  monthlyIncome: 0,
  monthlyExpense: 0,
  
  // Initialize app
  initializeApp: async () => {
    set({ isLoading: true });
    
    try {
      // Initialize database
      await databaseService.init();
      
      // Fix invalid icons first
      await databaseService.fixInvalidIcons();
      
      // Load all data
      await Promise.all([
        get().loadTransactions(),
        get().loadCategories(),
        get().loadAssets(),
        get().loadBudgets(),
      ]);
      
      // Load settings
      const theme = await databaseService.getSetting('theme') as 'light' | 'dark' | 'auto' || 'auto';
      const currency = await databaseService.getSetting('currency') || 'IDR';
      
      set({
        theme,
        currency,
      });
      
      // Update summary data
      await get().updateSummaryData();
      
    } catch (error) {
      console.error('App initialization failed:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  // Transaction actions
  loadTransactions: async () => {
    try {
      const transactions = await databaseService.getTransactions();
      set({ transactions });
    } catch (error) {
      console.error('Failed to load transactions:', error);
    }
  },
  
  addTransaction: async (transaction) => {
    try {
      await databaseService.addTransaction(transaction);
      await get().loadTransactions();
      await get().loadAssets(); // Refresh assets to update balances
      await get().updateSummaryData();
    } catch (error) {
      console.error('Failed to add transaction:', error);
      throw error;
    }
  },
  
  updateTransaction: async (id, updates) => {
    try {
      await databaseService.updateTransaction(id, updates);
      await get().loadTransactions();
      await get().loadAssets();
      await get().updateSummaryData();
    } catch (error) {
      console.error('Failed to update transaction:', error);
      throw error;
    }
  },
  
  deleteTransaction: async (id) => {
    try {
      await databaseService.deleteTransaction(id);
      await get().loadTransactions();
      await get().loadAssets();
      await get().updateSummaryData();
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      throw error;
    }
  },
  
  // Category actions
  loadCategories: async () => {
    try {
      const categories = await databaseService.getCategories();
      set({ categories });
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  },
  
  addCategory: async (category) => {
    try {
      await databaseService.addCategory(category);
      await get().loadCategories();
    } catch (error) {
      console.error('Failed to add category:', error);
      throw error;
    }
  },

  updateCategory: async (id: string, data: Partial<Category>) => {
    try {
      await databaseService.updateCategory(id, data);
      await get().loadCategories();
    } catch (error) {
      console.error('Failed to update category:', error);
      throw error;
    }
  },

  deleteCategory: async (id: string) => {
    try {
      await databaseService.deleteCategory(id);
      await get().loadCategories();
      await get().updateSummaryData();
    } catch (error) {
      console.error('Failed to delete category:', error);
      throw error;
    }
  },
  
  // Asset actions
  loadAssets: async () => {
    try {
      const assets = await databaseService.getAssets();
      set({ assets });
    } catch (error) {
      console.error('Failed to load assets:', error);
    }
  },
  
  addAsset: async (asset) => {
    try {
      await databaseService.addAsset(asset);
      await get().loadAssets();
      await get().updateSummaryData();
    } catch (error) {
      console.error('Failed to add asset:', error);
      throw error;
    }
  },

  updateAsset: async (id: string, updates: Partial<Asset>) => {
    try {
      await databaseService.updateAsset(id, updates);
      await get().loadAssets();
      await get().updateSummaryData();
    } catch (error) {
      console.error('Failed to update asset:', error);
      throw error;
    }
  },

  deleteAsset: async (id: string) => {
    try {
      await databaseService.deleteAsset(id);
      await get().loadAssets();
      await get().updateSummaryData();
    } catch (error) {
      console.error('Failed to delete asset:', error);
      throw error;
    }
  },
  
  // Budget actions
  loadBudgets: async () => {
    try {
      const budgets = await databaseService.getBudgets();
      set({ budgets });
    } catch (error) {
      console.error('Failed to load budgets:', error);
    }
  },
  
  addBudget: async (budget) => {
    try {
      await databaseService.addBudget(budget);
      await get().loadBudgets();
    } catch (error) {
      console.error('Failed to add budget:', error);
      throw error;
    }
  },

  updateBudget: async (id: string, updates: Partial<Budget>) => {
    try {
      await databaseService.updateBudget(id, updates);
      await get().loadBudgets();
    } catch (error) {
      console.error('Failed to update budget:', error);
      throw error;
    }
  },

  deleteBudget: async (id: string) => {
    try {
      await databaseService.deleteBudget(id);
      await get().loadBudgets();
    } catch (error) {
      console.error('Failed to delete budget:', error);
      throw error;
    }
  },
  
  // Settings actions
  loadSettings: async () => {
    try {
      const theme = await databaseService.getSetting('theme', 'light') as 'light' | 'dark' | 'auto';
      const currency = await databaseService.getSetting('currency', 'IDR');
      
      set({ 
        theme, 
        currency
      });
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  },

  updateSettings: async (settings: Partial<{ theme: 'light' | 'dark' | 'auto'; currency: string; }>) => {
    try {
      for (const [key, value] of Object.entries(settings)) {
        await databaseService.setSetting(key, value?.toString() || '');
      }
      set(settings);
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  },

  updateTheme: async (theme) => {
    try {
      await databaseService.setSetting('theme', theme);
      set({ theme });
    } catch (error) {
      console.error('Failed to update theme:', error);
    }
  },
  
  updateCurrency: async (currency) => {
    try {
      await databaseService.setSetting('currency', currency);
      set({ currency });
    } catch (error) {
      console.error('Failed to update currency:', error);
    }
  },
  

  
  // Summary actions
  updateSummaryData: async () => {
    try {
      const totalBalance = await databaseService.getTotalBalance();
      
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;
      
      const { income, expense } = await databaseService.getMonthlyTransactionSummary(currentYear, currentMonth);
      
      set({
        totalBalance,
        monthlyIncome: income,
        monthlyExpense: expense,
      });
    } catch (error) {
      console.error('Failed to update summary data:', error);
    }
  },
  
  // Data management actions
  clearAllData: async () => {
    try {
      await databaseService.clearAllData();
      // Reset store to initial state
      set({
        transactions: [],
        categories: [],
        assets: [],
        budgets: [],
        totalBalance: 0,
        monthlyIncome: 0,
        monthlyExpense: 0,
      });
    } catch (error) {
      console.error('Failed to clear all data:', error);
      throw error;
    }
  },

  importData: async (data: any) => {
    try {
      // Clear existing data first
      await get().clearAllData();
      
      // Import new data
      if (data.categories) {
        for (const category of data.categories) {
          await databaseService.addCategory(category);
        }
      }
      
      if (data.assets) {
        for (const asset of data.assets) {
          await databaseService.addAsset(asset);
        }
      }
      
      if (data.budgets) {
        for (const budget of data.budgets) {
          await databaseService.addBudget(budget);
        }
      }
      
      if (data.transactions) {
        for (const transaction of data.transactions) {
          await databaseService.addTransaction(transaction);
        }
      }
      
      if (data.settings) {
        await get().updateSettings(data.settings);
      }
      
      // Reload all data
      await get().loadTransactions();
      await get().loadCategories();
      await get().loadAssets();
      await get().loadBudgets();
      await get().loadSettings();
      await get().updateSummaryData();
    } catch (error) {
      console.error('Failed to import data:', error);
      throw error;
    }
  },

  exportData: async () => {
    try {
      const state = get();
      return {
        transactions: state.transactions,
        categories: state.categories,
        assets: state.assets,
        budgets: state.budgets,
        settings: {
          theme: state.theme,
          currency: state.currency,
        },
      };
    } catch (error) {
      console.error('Failed to export data:', error);
      throw error;
    }
  },


}));

// Helper hooks for specific data
export const useTransactions = () => useAppStore((state) => state.transactions);
export const useCategories = () => useAppStore((state) => state.categories);
export const useAssets = () => useAppStore((state) => state.assets);
export const useBudgets = () => useAppStore((state) => state.budgets);
export const useTheme = () => useAppStore((state) => state.theme);

export const useSummaryData = () => useAppStore((state) => ({
  totalBalance: state.totalBalance,
  monthlyIncome: state.monthlyIncome,
  monthlyExpense: state.monthlyExpense,
}));

// Main store export
export const useDuwitStore = useAppStore;

// Alias for compatibility
export const useFinanceStore = useAppStore;
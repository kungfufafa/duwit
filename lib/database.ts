import * as SQLite from 'expo-sqlite';
import { Asset, Budget, Category, Transaction } from './types';

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  async init(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync('duwit.db');
      await this.createTables();
      await this.insertDefaultData();
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Create categories table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        isDefault BOOLEAN DEFAULT FALSE
      );
    `);

    // Create assets table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS assets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('cash', 'bank', 'ewallet', 'investment')),
        initialBalance REAL NOT NULL DEFAULT 0,
        currentBalance REAL NOT NULL DEFAULT 0,
        icon TEXT NOT NULL,
        color TEXT NOT NULL
      );
    `);

    // Create transactions table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        amount REAL NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
        categoryId TEXT NOT NULL,
        assetId TEXT NOT NULL,
        date TEXT NOT NULL,
        note TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        FOREIGN KEY (categoryId) REFERENCES categories(id),
        FOREIGN KEY (assetId) REFERENCES assets(id)
      );
    `);

    // Create budgets table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS budgets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        amount REAL NOT NULL,
        period TEXT NOT NULL DEFAULT 'monthly',
        categoryId TEXT,
        assetId TEXT,
        startDate TEXT NOT NULL,
        endDate TEXT NOT NULL,
        isActive BOOLEAN DEFAULT TRUE,
        FOREIGN KEY (categoryId) REFERENCES categories(id),
        FOREIGN KEY (assetId) REFERENCES assets(id)
      );
    `);

    // Create settings table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'string'
      );
    `);

    // Create indexes
    await this.db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
      CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(categoryId);
      CREATE INDEX IF NOT EXISTS idx_transactions_asset ON transactions(assetId);
      CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
      CREATE INDEX IF NOT EXISTS idx_budgets_period ON budgets(startDate, endDate);
      CREATE INDEX IF NOT EXISTS idx_budgets_category ON budgets(categoryId);
      CREATE INDEX IF NOT EXISTS idx_budgets_active ON budgets(isActive);
    `);
  }

  private async insertDefaultData(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Check if default data already exists
    const categoriesCount = await this.db.getFirstAsync('SELECT COUNT(*) as count FROM categories WHERE isDefault = 1');
    if ((categoriesCount as any)?.count > 0) return;

    // Insert default categories
    const defaultCategories = [
      { id: 'cat_food', name: 'Makanan & Minuman', type: 'expense', icon: 'restaurant-outline', color: '#FF6B6B', isDefault: true },
      { id: 'cat_transport', name: 'Transportasi', type: 'expense', icon: 'car-outline', color: '#4ECDC4', isDefault: true },
      { id: 'cat_entertainment', name: 'Hiburan', type: 'expense', icon: 'film-outline', color: '#45B7D1', isDefault: true },
      { id: 'cat_shopping', name: 'Belanja', type: 'expense', icon: 'bag-outline', color: '#96CEB4', isDefault: true },
      { id: 'cat_health', name: 'Kesehatan', type: 'expense', icon: 'heart-outline', color: '#FFEAA7', isDefault: true },
      { id: 'cat_salary', name: 'Gaji', type: 'income', icon: 'briefcase-outline', color: '#6C5CE7', isDefault: true },
      { id: 'cat_bonus', name: 'Bonus', type: 'income', icon: 'gift-outline', color: '#A29BFE', isDefault: true },
      { id: 'cat_investment', name: 'Investasi', type: 'income', icon: 'trending-up-outline', color: '#FD79A8', isDefault: true }
    ];

    for (const category of defaultCategories) {
      await this.db.runAsync(
        'INSERT INTO categories (id, name, type, icon, color, isDefault) VALUES (?, ?, ?, ?, ?, ?)',
        [category.id, category.name, category.type, category.icon, category.color, category.isDefault]
      );
    }

    // Insert default assets
    const defaultAssets = [
      { id: 'asset_cash', name: 'Tunai', type: 'cash', initialBalance: 0, currentBalance: 0, icon: 'wallet-outline', color: '#2ECC71' },
      { id: 'asset_bank', name: 'Rekening Bank', type: 'bank', initialBalance: 0, currentBalance: 0, icon: 'business-outline', color: '#3498DB' },
      { id: 'asset_ewallet', name: 'E-Wallet', type: 'ewallet', initialBalance: 0, currentBalance: 0, icon: 'phone-portrait-outline', color: '#9B59B6' }
    ];

    for (const asset of defaultAssets) {
      await this.db.runAsync(
        'INSERT INTO assets (id, name, type, initialBalance, currentBalance, icon, color) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [asset.id, asset.name, asset.type, asset.initialBalance, asset.currentBalance, asset.icon, asset.color]
      );
    }

    // Insert default settings
    const defaultSettings = [
      { key: 'theme', value: 'auto', type: 'string' },
      { key: 'currency', value: 'IDR', type: 'string' },
      { key: 'first_launch', value: 'true', type: 'boolean' }
    ];

    for (const setting of defaultSettings) {
      await this.db.runAsync(
        'INSERT INTO settings (key, value, type) VALUES (?, ?, ?)',
        [setting.key, setting.value, setting.type]
      );
    }
  }

  // Transaction methods
  async addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');
    
    const id = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    
    await this.db.runAsync(
      'INSERT INTO transactions (id, amount, type, categoryId, assetId, date, note, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, transaction.amount, transaction.type, transaction.categoryId, transaction.assetId, transaction.date, transaction.note || '', now, now]
    );
    
    // Update asset balance
    await this.updateAssetBalance(transaction.assetId, transaction.amount, transaction.type);
    
    return id;
  }

  async getTransactions(limit?: number): Promise<Transaction[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const query = limit 
      ? 'SELECT * FROM transactions ORDER BY date DESC, createdAt DESC LIMIT ?'
      : 'SELECT * FROM transactions ORDER BY date DESC, createdAt DESC';
    
    const params = limit ? [limit] : [];
    const result = await this.db.getAllAsync(query, params);
    
    return result as Transaction[];
  }

  async updateTransaction(id: string, updates: Partial<Transaction>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const updatedAt = new Date().toISOString();
    const fields = Object.keys(updates).filter(key => key !== 'id').map(key => `${key} = ?`).join(', ');
    const values = Object.values(updates).filter((_, index) => Object.keys(updates)[index] !== 'id');
    
    await this.db.runAsync(
      `UPDATE transactions SET ${fields}, updatedAt = ? WHERE id = ?`,
      [...values, updatedAt, id]
    );
  }

  async deleteTransaction(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    // Get transaction details before deletion for balance update
    const transaction = await this.db.getFirstAsync('SELECT * FROM transactions WHERE id = ?', [id]) as Transaction;
    
    if (transaction) {
      // Reverse the balance change
      const reverseAmount = transaction.type === 'income' ? -transaction.amount : transaction.amount;
      await this.updateAssetBalance(transaction.assetId, reverseAmount, transaction.type === 'income' ? 'expense' : 'income');
    }
    
    await this.db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
  }

  // Category methods
  async getCategories(type?: 'income' | 'expense'): Promise<Category[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const query = type 
      ? 'SELECT * FROM categories WHERE type = ? ORDER BY name'
      : 'SELECT * FROM categories ORDER BY type, name';
    
    const params = type ? [type] : [];
    const result = await this.db.getAllAsync(query, params);
    
    return result as Category[];
  }

  async addCategory(category: Omit<Category, 'id'>): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');
    
    const id = `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    await this.db.runAsync(
      'INSERT INTO categories (id, name, type, icon, color, isDefault) VALUES (?, ?, ?, ?, ?, ?)',
      [id, category.name, category.type, category.icon, category.color, category.isDefault]
    );
    
    return id;
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const fields = Object.keys(updates).filter(key => key !== 'id').map(key => `${key} = ?`).join(', ');
    const values = Object.values(updates).filter((_, index) => Object.keys(updates)[index] !== 'id');
    
    await this.db.runAsync(
      `UPDATE categories SET ${fields} WHERE id = ?`,
      [...values, id]
    );
  }

  async deleteCategory(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    // Check if category is default
    const result = await this.db.getFirstAsync(
      'SELECT isDefault FROM categories WHERE id = ?',
      [id]
    ) as { isDefault: number } | null;
    
    if (result?.isDefault) {
      throw new Error('Cannot delete default category');
    }

    await this.db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
  }

  // Asset methods
  async getAssets(): Promise<Asset[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.db.getAllAsync('SELECT * FROM assets ORDER BY name');
    return result as Asset[];
  }

  async addAsset(asset: Omit<Asset, 'id' | 'currentBalance'>): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');
    
    const id = `asset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    await this.db.runAsync(
      'INSERT INTO assets (id, name, type, initialBalance, currentBalance, icon, color) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, asset.name, asset.type, asset.initialBalance, asset.initialBalance, asset.icon, asset.color]
    );
    
    return id;
  }

  async updateAsset(id: string, updates: Partial<Asset>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    // Check if initialBalance is being updated
    if (updates.initialBalance !== undefined) {
      // Get current transaction balance for this asset
      const transactionBalance = await this.getAssetTransactionBalance(id);
      
      // Calculate new currentBalance = new initialBalance + transaction balance
      updates.currentBalance = updates.initialBalance + transactionBalance;
    }
    
    const fields = Object.keys(updates).filter(key => key !== 'id').map(key => `${key} = ?`).join(', ');
    const values = Object.values(updates).filter((_, index) => Object.keys(updates)[index] !== 'id');
    
    await this.db.runAsync(
      `UPDATE assets SET ${fields} WHERE id = ?`,
      [...values, id]
    );
  }

  async deleteAsset(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync('DELETE FROM assets WHERE id = ?', [id]);
  }

  private async updateAssetBalance(assetId: string, amount: number, type: 'income' | 'expense'): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const balanceChange = type === 'income' ? amount : -amount;
    
    await this.db.runAsync(
      'UPDATE assets SET currentBalance = currentBalance + ? WHERE id = ?',
      [balanceChange, assetId]
    );
  }

  // Calculate the net balance from all transactions for a specific asset
  private async getAssetTransactionBalance(assetId: string): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    
    const incomeResult = await this.db.getFirstAsync(
      'SELECT SUM(amount) as total FROM transactions WHERE assetId = ? AND type = "income"',
      [assetId]
    );
    
    const expenseResult = await this.db.getFirstAsync(
      'SELECT SUM(amount) as total FROM transactions WHERE assetId = ? AND type = "expense"',
      [assetId]
    );
    
    const income = (incomeResult as any)?.total || 0;
    const expense = (expenseResult as any)?.total || 0;
    
    return income - expense;
  }

  // Settings methods
  async getSetting(key: string, defaultValue?: string, type?: string): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.db.getFirstAsync('SELECT value FROM settings WHERE key = ?', [key]);
    return (result as any)?.value || defaultValue || '';
  }

  async setSetting(key: string, value: string, type: string = 'string'): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value, type) VALUES (?, ?, ?)',
      [key, value, type]
    );
  }

  // Budget methods
  async getBudgets(): Promise<Budget[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.db.getAllAsync('SELECT * FROM budgets WHERE isActive = 1 ORDER BY name');
    return result as Budget[];
  }

  async addBudget(budget: Omit<Budget, 'id'>): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');
    
    const id = `budget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    await this.db.runAsync(
      'INSERT INTO budgets (id, name, amount, period, categoryId, assetId, startDate, endDate, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, budget.name, budget.amount, budget.period, budget.categoryId || null, budget.assetId || null, budget.startDate, budget.endDate, budget.isActive]
    );
    
    return id;
  }

  async updateBudget(id: string, updates: Partial<Budget>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const fields = Object.keys(updates).filter(key => key !== 'id').map(key => `${key} = ?`).join(', ');
    const values = Object.values(updates).filter((_, index) => Object.keys(updates)[index] !== 'id');
    
    await this.db.runAsync(
      `UPDATE budgets SET ${fields} WHERE id = ?`,
      [...values, id]
    );
  }

  async deleteBudget(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync('DELETE FROM budgets WHERE id = ?', [id]);
  }

  // Utility methods
  async getTotalBalance(): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.db.getFirstAsync('SELECT SUM(currentBalance) as total FROM assets');
    return (result as any)?.total || 0;
  }

  async getMonthlyTransactionSummary(year: number, month: number): Promise<{ income: number; expense: number }> {
    if (!this.db) throw new Error('Database not initialized');
    
    const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
    const endDate = `${year}-${month.toString().padStart(2, '0')}-31`;
    
    const incomeResult = await this.db.getFirstAsync(
      'SELECT SUM(amount) as total FROM transactions WHERE type = "income" AND date >= ? AND date <= ?',
      [startDate, endDate]
    );
    
    const expenseResult = await this.db.getFirstAsync(
      'SELECT SUM(amount) as total FROM transactions WHERE type = "expense" AND date >= ? AND date <= ?',
      [startDate, endDate]
    );
    
    return {
      income: (incomeResult as any)?.total || 0,
      expense: (expenseResult as any)?.total || 0
    };
  }

  // Data management methods
  async clearAllData(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    // Clear all tables except settings
    await this.db.runAsync('DELETE FROM transactions');
    await this.db.runAsync('DELETE FROM categories WHERE isDefault = 0');
    await this.db.runAsync('DELETE FROM assets');
    await this.db.runAsync('DELETE FROM budgets');
    
    // Reset settings to defaults (except user preferences like theme)
    await this.db.runAsync('UPDATE settings SET value = "false" WHERE key = "first_launch"');
  }

  async fixInvalidIcons(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    // Update invalid icons in categories
    await this.db.runAsync("UPDATE categories SET icon = 'film-outline' WHERE icon = 'movie'");
    await this.db.runAsync("UPDATE categories SET icon = 'bag-outline' WHERE icon = 'shopping-bag'");
    await this.db.runAsync("UPDATE categories SET icon = 'heart-outline' WHERE icon = 'medical-bag'");
    
    // Update invalid icons in assets if any
    await this.db.runAsync("UPDATE assets SET icon = 'film-outline' WHERE icon = 'movie'");
    await this.db.runAsync("UPDATE assets SET icon = 'bag-outline' WHERE icon = 'shopping-bag'");
    await this.db.runAsync("UPDATE assets SET icon = 'heart-outline' WHERE icon = 'medical-bag'");
  }
}

export const databaseService = new DatabaseService();
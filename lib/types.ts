export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  assetId: string;
  date: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  isDefault: boolean;
}

export interface Asset {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'ewallet' | 'investment';
  initialBalance: number;
  currentBalance: number;
  icon: string;
  color: string;
}

export interface Budget {
  id: string;
  name: string;
  amount: number;
  period: string;
  categoryId?: string;
  assetId?: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface Setting {
  key: string;
  value: string;
  type: string;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  currency: string;
  notificationsEnabled: boolean;
  language: string;
}

export type TransactionType = 'income' | 'expense';
export type AssetType = 'cash' | 'bank' | 'investment' | 'other';
export type BudgetPeriod = 'monthly' | 'weekly' | 'yearly';
export type ThemeType = 'light' | 'dark' | 'system';
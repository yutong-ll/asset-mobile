import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 1. 定义数据结构接口
export interface Account {
  id: string; // 使用 string 方便生成唯一 UUID
  name: string;
  remark: string;
  balance: number;
  bgColor: string;
}

export interface StatRecord {
  id: string;
  title: string;
  timestamp: number;
  totalExpense: number;
  totalIncome: number;
}

// 2. 定义 Store 包含的状态和方法接口
interface AssetStore {
  // 状态
  accounts: Account[];
  statRecords: StatRecord[];
  
  // 操作方法
  updateAccountBalance: (id: string, newBalance: number) => void;
  addAccount: (account: Account) => void;
  deleteAccount: (id: string) => void;
  addStatRecord: (record: StatRecord) => void;
}

// 3. 预设的初始数据 (对应原先的 mockAccounts)
const initialAccounts: Account[] = [
  { id: '1', name: '招商银行', remark: '尾号 0123', balance: 12500.00, bgColor: 'bg-blue-200' },
  { id: '2', name: '微信钱包', remark: '日常消费', balance: 3200.50, bgColor: 'bg-orange-200' },
  { id: '3', name: '支付宝', remark: '', balance: 800.00, bgColor: 'bg-green-200' },
  { id: '4', name: '建设银行', remark: '房贷扣款', balance: 50000.00, bgColor: 'bg-yellow-200' },
];

// 4. 创建 Store 并挂载 persist 中间件
export const useAssetStore = create<AssetStore>()(
  persist(
    (set) => ({
      accounts: initialAccounts,
      statRecords: [],

      // 更新单个账户的余额
      updateAccountBalance: (id, newBalance) =>
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id ? { ...acc, balance: newBalance } : acc
          ),
        })),

      // 添加新账户
      addAccount: (account) =>
        set((state) => ({ accounts: [...state.accounts, account] })),

      // 删除账户
      deleteAccount: (id) =>
        set((state) => ({
          accounts: state.accounts.filter((acc) => acc.id !== id),
        })),

      // 保存一条统计快照
      addStatRecord: (record) =>
        set((state) => ({
          statRecords: [record, ...state.statRecords], // 新记录放在最前面
        })),
    }),
    {
      name: 'asset-management-storage', // localStorage 中的 key 名称
    }
  )
);
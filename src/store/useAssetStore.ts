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

export interface AccountChange {
  accountId: string;
  accountName: string;
  initialBalance: number; // 期初金额
  income: number; // 收入
  expense: number; // 支出
  finalBalance: number; // 期末金额
}

export interface StatRecord {
  id: string;
  title: string;
  timestamp: number;
  totalExpense: number;
  totalIncome: number;
  changes: AccountChange[]; // 各账户变动明细
}

// 2. 定义 Store 包含的状态和方法接口
interface AssetStore {
  // 状态
  accounts: Account[];
  statRecords: StatRecord[];

  // 临时编辑状态（编辑时缓存）
  editingChanges: Map<string, number>; // 账户ID -> 临时金额
  preEditBalances: Map<string, number>; // 编辑前的金额快照
  
  // 操作方法
  updateAccountBalance: (id: string, newBalance: number) => void;
  addAccount: (account: Account) => void;
  deleteAccount: (id: string) => void;
  updateAccountInfo: (id: string, name: string, remark: string, bgColor: string) => void;
  addStatRecord: (record: StatRecord) => void;
  deleteStatRecord: (id: string) => void;

  // 编辑态相关方法
  initEditingChanges: (accounts: Account[]) => void;
  setEditingChange: (id: string, newBalance: number) => void;
  clearEditingChanges: () => void;
  getEditingBalance: (id: string, originalBalance: number) => number;
  saveAllChanges: () => void;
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
    (set, get) => ({
      accounts: initialAccounts,
      statRecords: [],
      editingChanges: new Map(),
      preEditBalances: new Map(),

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

      // 更新账户基本信息（名称、备注、颜色）
      updateAccountInfo: (id, name, remark, bgColor) =>
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id ? { ...acc, name, remark, bgColor } : acc
          ),
        })),

      // 保存一条统计快照
      addStatRecord: (record) =>
        set((state) => ({
          statRecords: [record, ...state.statRecords],
        })),

      // 删除统计记录
      deleteStatRecord: (id) =>
        set((state) => ({
          statRecords: state.statRecords.filter((r) => r.id !== id),
        })),

      // 初始化编辑状态的临时缓存
      initEditingChanges: (accounts) => {
        const preEditBalances = new Map<string, number>();
        const editingChanges = new Map<string, number>();
        accounts.forEach((acc) => {
          preEditBalances.set(acc.id, acc.balance);
          editingChanges.set(acc.id, acc.balance);
        });
        set({ editingChanges, preEditBalances });
      },

      // 更新单个账户的临时编辑金额
      setEditingChange: (id, newBalance) =>
        set((state) => {
          const newEditingChanges = new Map(state.editingChanges);
          newEditingChanges.set(id, newBalance);
          return { editingChanges: newEditingChanges };
        }),

      // 清除编辑状态
      clearEditingChanges: () =>
        set({ editingChanges: new Map(), preEditBalances: new Map() }),

      // 获取编辑后的金额（优先返回临时编辑值）
      getEditingBalance: (id, originalBalance) => {
        const { editingChanges } = get();
        return editingChanges.get(id) ?? originalBalance;
      },

      // 保存所有编辑变更
      saveAllChanges: () => {
        const { editingChanges, preEditBalances, accounts } = get();
        const newAccounts = accounts.map((acc) => {
          const newBalance = editingChanges.get(acc.id);
          if (newBalance !== undefined && newBalance !== acc.balance) {
            return { ...acc, balance: newBalance };
          }
          return acc;
        });
        set({
          accounts: newAccounts,
          editingChanges: new Map(),
          preEditBalances: new Map(),
        });
      },
    }),
    {
      name: 'asset-management-storage',
      partialize: (state) => ({
        accounts: state.accounts,
        statRecords: state.statRecords,
      }),
    }
  )
);
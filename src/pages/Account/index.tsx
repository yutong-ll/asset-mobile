import { useState } from 'react';
import { NavBar, Button, Modal, Input, Toast } from 'antd-mobile';
import { useAssetStore, type Account } from '../../store/useAssetStore';
import Calculator from './components/Calculator';
import EditCardModal from './components/EditCardModal';
import AddCardModal from './components/AddCardModal';

const AccountPage = () => {
  const accounts = useAssetStore((state) => state.accounts);
  const addAccount = useAssetStore((state) => state.addAccount);
  const deleteAccount = useAssetStore((state) => state.deleteAccount);
  const updateAccountInfo = useAssetStore((state) => state.updateAccountInfo);
  const addStatRecord = useAssetStore((state) => state.addStatRecord);
  const initEditingChanges = useAssetStore((state) => state.initEditingChanges);
  const setEditingChange = useAssetStore((state) => state.setEditingChange);
  const clearEditingChanges = useAssetStore((state) => state.clearEditingChanges);
  const getEditingBalance = useAssetStore((state) => state.getEditingBalance);
  const saveAllChanges = useAssetStore((state) => state.saveAllChanges);

  // 展开的卡片 ID（null = 全部收起）
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // 编辑态
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [editingBalances, setEditingBalances] = useState<Map<string, number>>(new Map());

  // 弹窗状态
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [statName, setStatName] = useState('');
  const [showSaveStatModal, setShowSaveStatModal] = useState(false);

  // 点击展开/收起卡片
  const handleToggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // 打开编辑弹窗
  const handleOpenEdit = (acc: Account, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingAccount(acc);
    setEditModalVisible(true);
    setExpandedId(null);
  };

  // 保存账户信息（名称、备注、颜色）
  const handleSaveAccount = (id: string, name: string, remark: string, bgColor: string) => {
    updateAccountInfo(id, name, remark, bgColor);
    Toast.show({ content: '保存成功', icon: 'success' });
  };

  // 删除账户
  const handleDeleteAccount = (id: string) => {
    deleteAccount(id);
    Toast.show('已删除');
    if (expandedId === id) {
      setExpandedId(null);
    }
  };

  // 添加账户
  const handleAddAccount = (account: Account) => {
    addAccount(account);
    Toast.show({ content: '添加成功', icon: 'success' });
  };

  // 进入编辑态
  const handleEnterEditMode = () => {
    const snapshot = new Map<string, number>();
    accounts.forEach((acc) => snapshot.set(acc.id, acc.balance));
    setEditingBalances(snapshot);
    initEditingChanges(accounts);
    setIsEditMode(true);
    setSelectedCardId(accounts.length > 0 ? accounts[0].id : null);
  };

  // 退出编辑态
  const handleExitEditMode = (save: boolean = false) => {
    if (save) {
      saveAllChanges();
      Toast.show({ content: '保存成功', icon: 'success' });
    } else {
      clearEditingChanges();
      Toast.show('已取消');
    }
    setIsEditMode(false);
    setSelectedCardId(null);
  };

  // 点击选中卡片
  const handleEditSelectCard = (id: string) => {
    setSelectedCardId(id);
  };

  // 计算器确认
  const handleCalcConfirm = (newBalance: number) => {
    if (selectedCardId) {
      setEditingChange(selectedCardId, newBalance);
    }
  };

  // 获取显示余额（编辑态用临时值）
  const getDisplayBalance = (acc: Account) => {
    if (isEditMode) {
      return getEditingBalance(acc.id, acc.balance);
    }
    return acc.balance;
  };

  // 计算变动
  const calculateChanges = () => {
    let totalIncome = 0;
    let totalExpense = 0;
    const changes: any[] = [];

    accounts.forEach((acc) => {
      const beforeBalance = editingBalances.get(acc.id) ?? acc.balance;
      const afterBalance = getEditingBalance(acc.id, acc.balance);
      const diff = afterBalance - beforeBalance;

      if (diff !== 0) {
        if (diff > 0) totalIncome += diff;
        else totalExpense += Math.abs(diff);

        changes.push({
          accountId: acc.id,
          accountName: acc.name,
          initialBalance: beforeBalance,
          income: diff > 0 ? diff : 0,
          expense: diff < 0 ? Math.abs(diff) : 0,
          finalBalance: afterBalance,
        });
      }
    });

    return { totalIncome, totalExpense, changes };
  };

  // 保存统计
  const handleSaveStat = () => {
    const { totalIncome, totalExpense, changes } = calculateChanges();
    saveAllChanges();

    const record = {
      id: Date.now().toString(),
      title: statName.trim() || `统计 ${new Date().toLocaleDateString()}`,
      timestamp: Date.now(),
      totalIncome,
      totalExpense,
      changes,
    };

    addStatRecord(record);
    setShowSaveStatModal(false);
    setStatName('');
    setIsEditMode(false);
    setSelectedCardId(null);
    Toast.show({ content: '统计已保存', icon: 'success' });
  };

  // 当前编辑选中的卡片
  const currentEditAccount = accounts.find((acc) => acc.id === selectedCardId) || null;

  // 卡片背景色映射
  const getCardBgClass = (bgColor: string) => {
    const bgMap: Record<string, string> = {
      'bg-blue-200': 'bg-card-blue',
      'bg-orange-200': 'bg-card-orange',
      'bg-green-200': 'bg-card-green',
      'bg-yellow-200': 'bg-card-yellow',
      'bg-pink-200': 'bg-card-pink',
      'bg-purple-200': 'bg-card-purple',
      'bg-cyan-200': 'bg-card-cyan',
      'bg-gray-200': 'bg-card-gray',
    };
    return bgMap[bgColor] || 'bg-card-blue';
  };

  return (
    <div className="h-full flex flex-col warm-bg overflow-hidden">
      <NavBar backArrow={false} className="!bg-transparent flex-shrink-0">
        <span className="font-semibold text-lg" style={{ color: 'var(--text-h)' }}>
          {isEditMode ? '编辑模式' : '我的资产'}
        </span>
      </NavBar>

      {/* 总资产 */}
      <div className="px-4 pb-3 flex-shrink-0">
        <div className="bg-white/70 backdrop-blur-md rounded-xl p-3 shadow-sm border border-white/50">
          <p className="text-xs mb-0.5" style={{ color: 'var(--text-light)' }}>总资产</p>
          <p className="text-xl font-bold" style={{ color: 'var(--text-h)' }}>
            ¥{accounts.reduce((sum, acc) => sum + getDisplayBalance(acc), 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* ========== 浏览态：纵向卡片列表 ========== */}
      {!isEditMode && (
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {/* 卡片列表 */}
          {accounts.length > 0 && (
            <div className="space-y-3">
              {accounts.map((acc) => {
                const isExpanded = expandedId === acc.id;

                return (
                  <div
                    key={acc.id}
                    className={`rounded-xl p-3 transition-all duration-300 ${getCardBgClass(acc.bgColor)}`}
                  >
                    <div
                      className="flex justify-between items-center cursor-pointer"
                      onClick={() => handleToggleExpand(acc.id)}
                    >
                      {/* 左侧：账户名称 */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-semibold text-gray-800 truncate">{acc.name}</h3>
                        {acc.remark && (
                          <p className="text-xs text-gray-500 mt-0.5 truncate">{acc.remark}</p>
                        )}
                      </div>

                      {/* 右侧：金额 + 展开图标 */}
                      <div className="flex items-center gap-3 ml-2">
                        <div className="text-right">
                          <p className="text-xl font-bold text-gray-800">{acc.balance.toFixed(2)}</p>
                          <p className="text-xs text-gray-500">元</p>
                        </div>
                        <div
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/90 text-[var(--primary)] shadow-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleExpand(acc.id);
                          }}
                        >
                          {isExpanded ? '▲' : '▼'}
                        </div>
                      </div>
                    </div>

                    {/* 展开操作栏 */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-gray-200/50 space-y-2">
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => handleOpenEdit(acc, e)}
                            className="flex-1 py-2 text-sm font-medium rounded-lg bg-white/90 text-[var(--primary)] shadow-sm active:scale-95 transition-transform"
                          >
                            编辑
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmId(acc.id);
                            }}
                            className="flex-1 py-2 text-sm font-medium rounded-lg bg-white/90 text-[var(--expense)] shadow-sm active:scale-95 transition-transform"
                          >
                            删除
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 空状态 */}
          {accounts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 mb-3 rounded-full bg-orange-100/50 flex items-center justify-center">
                <span className="text-2xl">💰</span>
              </div>
              <p className="text-sm mb-1" style={{ color: 'var(--text-light)' }}>暂无资产账户</p>
              <p className="text-xs mb-4" style={{ color: 'var(--text-light)' }}>添加你的第一个账户</p>
            </div>
          )}

          {/* 底部按钮 */}
          <div className="mt-3 space-y-2">
            <button
              onClick={() => setAddModalVisible(true)}
              className="w-full py-3 rounded-xl border-2 border-dashed font-medium text-sm active:scale-98 transition-transform flex items-center justify-center gap-1"
              style={{ borderColor: 'var(--primary)', color: 'var(--primary)', background: 'rgba(255,138,101,0.05)' }}
            >
              <span className="text-lg">+</span> 添加资产
            </button>

            {accounts.length > 0 && (
              <button
                onClick={handleEnterEditMode}
                className="w-full py-2.5 rounded-xl text-white text-sm font-medium btn-gradient active:scale-98 transition-transform"
              >
                更新
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========== 编辑态：平铺卡片 + 计算器 ========== */}
      {isEditMode && (
        <>
          <div className="flex-1 overflow-y-auto px-4 pb-2">
            {/* 平铺卡片列表 */}
            {accounts.map((acc) => {
              const isSelected = selectedCardId === acc.id;
              const displayBalance = getDisplayBalance(acc);

              return (
                <div
                  key={acc.id}
                  onClick={() => handleEditSelectCard(acc.id)}
                  className={`relative rounded-xl p-3 mb-2 cursor-pointer transition-all duration-200 ${getCardBgClass(acc.bgColor)} border-2 ${isSelected ? 'border-[var(--primary)]' : 'border-transparent'}`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-800 truncate">{acc.name}</h3>
                      {acc.remark && (
                        <p className="text-xs text-gray-600/80 truncate">{acc.remark}</p>
                      )}
                    </div>
                    <div className="text-right ml-2">
                      <p className="text-lg font-bold text-gray-800">{displayBalance.toFixed(2)}</p>
                      <p className="text-xs text-gray-500/80">元</p>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[var(--primary)] rounded-full flex items-center justify-center shadow">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 计算器面板 */}
          <div className="flex-shrink-0 bg-white border-t" style={{ borderColor: 'var(--border)' }}>
            {/* 当前编辑账户提示 */}
            {currentEditAccount && (
              <div className="px-4 py-1.5 text-center text-xs" style={{ color: 'var(--text-light)' }}>
                {currentEditAccount.name} · 余额 ¥{getDisplayBalance(currentEditAccount).toFixed(2)}
              </div>
            )}
            <div className="px-3 pb-2">
              {currentEditAccount ? (
                <Calculator
                  currentBalance={getDisplayBalance(currentEditAccount)}
                  onConfirm={handleCalcConfirm}
                  onClose={() => handleExitEditMode(false)}
                />
              ) : (
                <div className="text-center py-4 text-xs" style={{ color: 'var(--text-light)' }}>
                  点击上方卡片选择要编辑的账户
                </div>
              )}
            </div>

            {/* 底部操作栏 */}
            <div className="flex gap-2 px-3 pb-2 safe-area-inset-bottom">
              <Button
                block
                size="small"
                className="!rounded-lg !bg-gray-100 !border-0 h-9"
                style={{ color: 'var(--text-light)' }}
                onClick={() => handleExitEditMode(false)}
              >
                取消
              </Button>
              <Button
                block
                size="small"
                className="!rounded-lg h-9 !border-0"
                style={{ backgroundColor: 'var(--income)', color: 'white' }}
                onClick={() => handleExitEditMode(true)}
              >
                保存
              </Button>
              <Button
                block
                size="small"
                className="!rounded-lg h-9 btn-gradient"
                onClick={() => setShowSaveStatModal(true)}
              >
                保存统计
              </Button>
            </div>
          </div>
        </>
      )}

      {/* ========== 弹窗 ========== */}

      {/* 删除确认 */}
      <Modal
        visible={deleteConfirmId !== null}
        title="确认删除"
        closeOnAction
        onClose={() => setDeleteConfirmId(null)}
        actions={[
          { key: 'cancel', text: '取消' },
          {
            key: 'confirm',
            text: '删除',
            danger: true,
            onClick: () => {
              if (deleteConfirmId) {
                handleDeleteAccount(deleteConfirmId);
                setDeleteConfirmId(null);
              }
            },
          },
        ]}
        content={<p className="text-center py-2 text-sm" style={{ color: 'var(--text-light)' }}>删除后无法恢复，确定要删除吗？</p>}
      />

      {/* 保存统计 */}
      <Modal
        visible={showSaveStatModal}
        title="保存统计"
        closeOnAction
        onClose={() => setShowSaveStatModal(false)}
        actions={[
          { key: 'cancel', text: '取消' },
          { key: 'save', text: '保存' },
        ]}
        onAction={(action) => {
          if (action.key === 'save') handleSaveStat();
        }}
        content={
          <div className="py-3">
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-h)' }}>统计名称</label>
            <Input
              value={statName}
              onChange={setStatName}
              placeholder="如：六月份收支盘点"
              className="!rounded-lg !border !px-3 !py-2"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
            />
            <p className="text-xs mt-2" style={{ color: 'var(--text-light)' }}>将保存当前所有账户余额变动记录</p>
          </div>
        }
      />

      <EditCardModal
        visible={editModalVisible}
        account={editingAccount}
        onClose={() => setEditModalVisible(false)}
        onSave={handleSaveAccount}
        onDelete={(id) => {
          setEditModalVisible(false);
          setDeleteConfirmId(id);
        }}
      />

      <AddCardModal
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAdd={handleAddAccount}
      />
    </div>
  );
};

export default AccountPage;

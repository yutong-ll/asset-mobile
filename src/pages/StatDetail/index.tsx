import { useNavigate, useParams } from 'react-router-dom';
import { NavBar, Button, Modal } from 'antd-mobile';
import { useAssetStore } from '../../store/useAssetStore';

const StatDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const statRecords = useAssetStore((state) => state.statRecords);
  const deleteStatRecord = useAssetStore((state) => state.deleteStatRecord);

  const record = statRecords.find((r) => r.id === id);

  if (!record) {
    return (
      <div className="h-full flex flex-col warm-bg">
        <NavBar onBack={() => navigate(-1)} className="!bg-transparent flex-shrink-0">
          <span className="font-semibold" style={{ color: 'var(--text-h)' }}>统计详情</span>
        </NavBar>
        <div className="flex-1 flex items-center justify-center">
          <p style={{ color: 'var(--text-light)' }}>记录不存在</p>
        </div>
      </div>
    );
  }

  const netChange = record.totalIncome - record.totalExpense;

  const handleDelete = () => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这条统计记录吗？删除后不可恢复。',
      confirmText: '删除',
      cancelText: '取消',
      onConfirm: () => {
        deleteStatRecord(record.id);
        navigate(-1);
      },
    });
  };

  return (
    <div className="h-full flex flex-col warm-bg">
      <NavBar onBack={() => navigate(-1)} className="!bg-transparent flex-shrink-0">
        <span className="font-semibold" style={{ color: 'var(--text-h)' }}>统计详情</span>
      </NavBar>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        {/* 头部汇总 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-white/50 mb-3">
          <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--text-h)' }}>
            {record.title}
          </h2>
          <p className="text-xs mb-4" style={{ color: 'var(--text-light)' }}>
            {new Date(record.timestamp).toLocaleString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>

          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2.5 rounded-xl" style={{ backgroundColor: 'rgba(229, 115, 115, 0.1)' }}>
              <p className="text-xs mb-0.5" style={{ color: 'var(--text-light)' }}>支出</p>
              <p className="text-base font-bold" style={{ color: 'var(--expense)' }}>
                -{record.totalExpense.toFixed(2)}
              </p>
            </div>
            <div className="text-center p-2.5 rounded-xl" style={{ backgroundColor: 'rgba(76, 175, 122, 0.1)' }}>
              <p className="text-xs mb-0.5" style={{ color: 'var(--text-light)' }}>收入</p>
              <p className="text-base font-bold" style={{ color: 'var(--income)' }}>
                +{record.totalIncome.toFixed(2)}
              </p>
            </div>
            <div className="text-center p-2.5 rounded-xl" style={{
              backgroundColor: netChange >= 0 ? 'rgba(76, 175, 122, 0.1)' : 'rgba(229, 115, 115, 0.1)'
            }}>
              <p className="text-xs mb-0.5" style={{ color: 'var(--text-light)' }}>净变动</p>
              <p className={`text-base font-bold ${netChange >= 0 ? 'text-income' : 'text-expense'}`}>
                {netChange >= 0 ? '+' : ''}{netChange.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* 明细列表 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 overflow-hidden">
          <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)', backgroundColor: 'rgba(255, 138, 101, 0.05)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-h)' }}>账户明细</h3>
          </div>

          {record.changes && record.changes.length > 0 ? (
            <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {record.changes.map((change) => (
                <div key={change.accountId} className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-sm" style={{ color: 'var(--text-h)' }}>
                      {change.accountName}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        change.finalBalance >= change.initialBalance
                          ? 'bg-green-50 text-[var(--income)]'
                          : 'bg-red-50 text-[var(--expense)]'
                      }`}
                    >
                      {change.finalBalance >= change.initialBalance ? '+' : ''}
                      {(change.finalBalance - change.initialBalance).toFixed(2)}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                      <p className="text-xs" style={{ color: 'var(--text-light)' }}>期初</p>
                      <p className="text-xs font-medium" style={{ color: 'var(--text-h)' }}>{change.initialBalance.toFixed(2)}</p>
                    </div>
                    <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'rgba(76, 175, 122, 0.1)' }}>
                      <p className="text-xs" style={{ color: 'var(--text-light)' }}>收入</p>
                      <p className="text-xs font-medium" style={{ color: 'var(--income)' }}>
                        {change.income > 0 ? '+' : ''}{change.income.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'rgba(229, 115, 115, 0.1)' }}>
                      <p className="text-xs" style={{ color: 'var(--text-light)' }}>支出</p>
                      <p className="text-xs font-medium" style={{ color: 'var(--expense)' }}>
                        {change.expense > 0 ? '-' : ''}{change.expense.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                      <p className="text-xs" style={{ color: 'var(--text-light)' }}>期末</p>
                      <p className="text-xs font-bold" style={{ color: 'var(--text-h)' }}>{change.finalBalance.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center" style={{ color: 'var(--text-light)' }}>暂无账户变动明细</div>
          )}
        </div>
      </div>

      {/* 底部删除按钮 */}
      <div className="flex-shrink-0 p-4 bg-white/80 backdrop-blur-sm border-t safe-area-inset-bottom" style={{ borderColor: 'var(--border)' }}>
        <Button
          block
          fill="outline"
          className="!rounded-xl !border-2 h-11 !border-[var(--expense)]"
          style={{ color: 'var(--expense)' }}
          onClick={handleDelete}
        >
          删除统计
        </Button>
      </div>
    </div>
  );
};

export default StatDetail;

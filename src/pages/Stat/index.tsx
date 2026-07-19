import { useNavigate } from 'react-router-dom';
import { NavBar, Empty } from 'antd-mobile';
import { RightOutline } from 'antd-mobile-icons';
import { useAssetStore } from '../../store/useAssetStore';

const Stat = () => {
  const navigate = useNavigate();
  const statRecords = useAssetStore((state) => state.statRecords);

  return (
    <div className="h-full flex flex-col warm-bg">
      <NavBar backArrow={false} className="!bg-transparent flex-shrink-0">
        <span className="font-semibold text-lg" style={{ color: 'var(--text-h)' }}>
          资产统计
        </span>
      </NavBar>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        {statRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 mb-4 rounded-full bg-orange-100/50 flex items-center justify-center">
              <span className="text-3xl">📊</span>
            </div>
            <p className="text-base mb-1" style={{ color: 'var(--text-light)' }}>暂无统计数据</p>
            <p className="text-xs text-center px-8" style={{ color: 'var(--text-light)' }}>
              在资产页面点击「更新余额」→「保存统计」来创建记录
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {statRecords.map((record) => (
              <div
                key={record.id}
                onClick={() => navigate(`/stat/${record.id}`)}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-white/50 cursor-pointer active:scale-[0.99] transition-transform"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold truncate mb-0.5" style={{ color: 'var(--text-h)' }}>
                      {record.title}
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--text-light)' }}>
                      {new Date(record.timestamp).toLocaleDateString('zh-CN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <RightOutline className="text-lg flex-shrink-0 ml-2" style={{ color: 'var(--text-light)' }} />
                </div>

                <div className="flex justify-between items-center pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                  <div className="text-center flex-1">
                    <p className="text-xs mb-0.5" style={{ color: 'var(--text-light)' }}>支出</p>
                    <p className="text-base font-bold" style={{ color: 'var(--expense)' }}>
                      -{record.totalExpense.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center flex-1 border-x" style={{ borderColor: 'var(--border)' }}>
                    <p className="text-xs mb-0.5" style={{ color: 'var(--text-light)' }}>收入</p>
                    <p className="text-base font-bold" style={{ color: 'var(--income)' }}>
                      +{record.totalIncome.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center flex-1">
                    <p className="text-xs mb-0.5" style={{ color: 'var(--text-light)' }}>净变动</p>
                    <p className={`text-base font-bold ${record.totalIncome - record.totalExpense >= 0 ? 'text-income' : 'text-expense'}`}>
                      {record.totalIncome - record.totalExpense >= 0 ? '+' : ''}
                      {(record.totalIncome - record.totalExpense).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Stat;

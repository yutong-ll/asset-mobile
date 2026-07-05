import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { TabBar, SafeArea } from 'antd-mobile';
import { AppOutline, UnorderedListOutline } from 'antd-mobile-icons';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location; // 获取当前路由路径

  const tabs = [
    { key: '/stat', title: '资产统计', icon: <AppOutline /> },
    { key: '/account', title: '账户管理', icon: <UnorderedListOutline /> },
  ];

  // 路由切换处理函数
  const setRouteActive = (value: string) => {
    navigate(value);
  };

  return (
    <div className="flex flex-col h-screen w-screen">
      {/* 顶部主内容区域：利用 flex-1 撑满剩余空间，超出自动滚动 */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* 底部导航区域：包含 TabBar 和 底部安全区适配 */}
      <div className="bg-white border-t">
        <TabBar activeKey={pathname} onChange={setRouteActive}>
          {tabs.map(item => (
            <TabBar.Item key={item.key} icon={item.icon} title={item.title} />
          ))}
        </TabBar>
        {/* SafeArea 是 antd-mobile 提供的成熟方案，专门防 iPhone 底部小黑条遮挡 */}
        <SafeArea position='bottom' />
      </div>
    </div>
  );
};

export default Layout;
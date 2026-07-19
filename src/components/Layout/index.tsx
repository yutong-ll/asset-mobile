import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { TabBar, SafeArea } from 'antd-mobile';
import { MoreOutline, HeartOutline } from 'antd-mobile-icons';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;

  const tabs = [
    { key: '/account', title: '资产', icon: <HeartOutline /> },
    { key: '/stat', title: '统计', icon: <HeartOutline /> },
  ];

  const setRouteActive = (value: string) => {
    navigate(value);
  };

  return (
    <div className="flex flex-col h-full warm-bg">
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>

      <div className="flex-shrink-0 bg-white/95 backdrop-blur-lg border-t shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <TabBar activeKey={pathname} onChange={setRouteActive}>
          {tabs.map((item) => (
            <TabBar.Item
              key={item.key}
              icon={item.icon}
              title={item.title}
            />
          ))}
        </TabBar>
        <SafeArea position="bottom" />
      </div>
    </div>
  );
};

export default Layout;

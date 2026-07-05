import { Routes, Route, Navigate } from 'react-router-dom';

import Layout from "./components/Layout";
import Stat from './pages/Stat';
import Account from './pages/Account';

const App = () => {
    return (
      <>
      <Routes>
      <Route path="/" element={<Layout />}>
        {/* 默认重定向到统计页面 */}
        <Route index element={<Navigate to="/stat" replace />} />
        <Route path="stat" element={<Stat />} />
        <Route path="account" element={<Account />} />
      </Route>
    </Routes>
    </>
    )
}

export default App;
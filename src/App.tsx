import { Routes, Route, Navigate } from 'react-router-dom';

import Layout from "./components/Layout";
import Stat from './pages/Stat';
import StatDetail from './pages/StatDetail';
import Account from './pages/Account';

const App = () => {
    return (
      <>
      <Routes>
      <Route path="/" element={<Layout />}>
        {/* 默认重定向到资产页面 */}
        <Route index element={<Navigate to="/account" replace />} />
        <Route path="account" element={<Account />} />
        <Route path="stat" element={<Stat />} />
        <Route path="stat/:id" element={<StatDetail />} />
      </Route>
    </Routes>
    </>
    )
}

export default App;
// src/main.jsx

import React, { Suspense, lazy } from 'react'; 
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';


// 読み込むコンポーネント
import App from './App.jsx'; // 受付端末
import KitchenDisplay from './KitchenDisplay.jsx'; // 受渡口端末

const AdminDashboard = lazy(() => import('./AdminDashboard.jsx')); // ★追加

const LoadingFallback = () => (
  <div style={{ padding: '40px', textAlign: 'center' }}>
    読み込み中...
  </div>
);

// 1. ルート（URL）の定義
const router = createBrowserRouter([
  {
    path: '/', // ルートURL (http://.../)
    element: <App />, // Appコンポーネント（受付端末）を表示
  },
  {
    path: '/kitchen', // http://.../kitchen
    element: <KitchenDisplay />, // KitchenDisplayコンポーネント（受渡口）を表示
  },
  { // ★管理画面のルートを追加
    path: '/admin', 
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <AdminDashboard />
      </Suspense>
    ),
  },
]);

// 2. ルーターをアプリに適用
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
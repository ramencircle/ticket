// src/KitchenDisplay.jsx

import React, { useState, useEffect } from 'react';
function KitchenDisplay() {
  // 未提供の注文リストを管理するState
  const [pendingOrders, setPendingOrders] = useState([]);

  // 代替: 簡易ポーリングで /api/orders?status=pending から取得する
  useEffect(() => {
    let mounted = true;
    const fetchPending = async () => {
      try {
        const res = await fetch('/api/orders?status=pending');
        if (!res.ok) throw new Error('fetch error');
        const data = await res.json();
        if (mounted) setPendingOrders(data);
      } catch (e) {
        console.error('注文一覧取得エラー', e);
      }
    };

    fetchPending();
    const id = setInterval(fetchPending, 3000); // 3秒毎に更新
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  // 番号タップ時（提供済にする）の処理
  const handleServeOrder = async (orderId) => {
    try {
      // REST API 経由でステータス更新
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'served' }),
      });
      if (!res.ok) throw new Error('更新失敗');
      // ポーリングが次回取得時に反映されます

    } catch (e) {
      console.error('更新エラー: ', e);
    }
  };

  return (
    <div className="kitchen-area">
      <h2>提供待ち（未提供）</h2>
      <div className="order-grid">
        {pendingOrders.length === 0 ? (
          <p>提供待ちの注文はありません</p>
        ) : (
          // 未提供の注文をボタンとして一覧表示
          pendingOrders.map((order) => (
            <button
              key={order.id}
              className="order-ticket"
              onClick={() => handleServeOrder(order.id)}
            >
              <h3>{order.serialNumber}</h3>
              {/* 注文内容の簡易表示 */}
              <ul>
                {order.items.map((item, index) => (
                  <li key={index}>{item.name}</li>
                ))}
              </ul>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default KitchenDisplay;
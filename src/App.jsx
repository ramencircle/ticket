import React, { useState } from 'react';
import './App.css'; // スタイリング用
import { MENU_ITEMS } from './menuData'; // ダミーメニュー
// バックエンド（MariaDB）経由のAPIに変更
import ReceiptModal from './ReceiptModal';

// バックエンドで採番・保存を行う設計のため、Firestore の参照は削除しました。


// --- メインコンポーネント ---
function App() {
  // カートの中身を管理するState
  const [cart, setCart] = useState([]);
  const [lastOrder, setLastOrder] = useState(null); // 直近注文（レシート表示用）
  const [showReceipt, setShowReceipt] = useState(false);

  // メニューアイテムをクリックした時の処理
  const handleAddItem = (item) => {
    setCart([...cart, item]);
  };

  // カートを空にする処理
  const handleClearCart = () => {
    setCart([]);
  };

  // 合計金額を計算
  const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);

  // 会計（注文確定）処理 (トランザクションを使った採番)
  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('カートが空です。');
      return;
    }

    let newOrderData = null; // 注文データ（印刷・アラート用）

    try {
      // バックエンド API に注文を投げる (server 側で採番・保存を行う)
      const resp = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, totalPrice }),
      });

      if (!resp.ok) throw new Error('注文APIエラー');
      newOrderData = await resp.json();

      // 7. 成功した場合、アプリ内でレシート表示とカートクリア
      setLastOrder(newOrderData);
      setShowReceipt(true);
      setCart([]);
      alert(`注文を確定しました。\n整理番号: ${newOrderData.serialNumber}`);

    } catch (e) {
      console.error('注文処理エラー: ', e);
      alert('注文処理に失敗しました。ネットワークやルールを確認してください。');
    }
  };


  // --- 画面の描画 ---
  return (
    <div className="app-container">
      {/* 左側: メニューエリア */}
      <div className="menu-area">
        <h2>メニュー</h2>
        <div className="menu-grid">
          {MENU_ITEMS.map((item) => (
            <button key={item.id} onClick={() => handleAddItem(item)}>
              {item.name}
              <br />
              {item.price}円
            </button>
          ))}
        </div>
      </div>

      {/* 右側: カート・決済エリア */}
      <div className="cart-area">
        <h2>カート</h2>
        <ul>
          {cart.map((item, index) => (
            <li key={index}>
              {item.name} ({item.price}円)
            </li>
          ))}
        </ul>
        <hr />
        <h3>合計金額: {totalPrice} 円</h3>
        <button onClick={handleClearCart}>カートを空にする</button>
        <button
          className="checkout-button"
          onClick={handleCheckout}
          disabled={cart.length === 0} // カートが空なら押せない
        >
          会計 (注文確定)
        </button>
      </div>
      {showReceipt && lastOrder && (
        <ReceiptModal order={lastOrder} onClose={() => setShowReceipt(false)} />
      )}
    </div>
  );
}

export default App;
import React, { useState } from 'react';
function AdminDashboard() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(false);

  // CSVダウンロードボタンが押された時の処理
  const handleDownloadCSV = async () => {
    setIsLoading(true);

    try {
      // 1. 選択された日付をフォーマットしてサーバにリクエストします

      // 2. サーバAPIに日付とステータスを投げて取得
      const dateParam = date.replace(/-/g, ''); // YYYYMMDD
      const res = await fetch(`/api/orders?status=served&date=${dateParam}`);
      if (!res.ok) throw new Error('取得失敗');
      const orders = await res.json();
      if (!orders || orders.length === 0) {
        alert('該当する売上データはありません。');
        setIsLoading(false);
        return;
      }

      // 4. CSVデータ（文字列）の生成
      let csvContent = "\uFEFF"; // BOM (Excel文字化け防止)
      csvContent += "売上時刻,商品名\n"; // ヘッダー行

      // 5. データをCSV形式に変換
      orders.forEach(order => {
        const timestamp = new Date(order.createdAt).toLocaleString('ja-JP');
        order.items.forEach(item => {
          const itemName = `"${item.name.replace(/"/g, '""')}"`;
          const line = `${timestamp},${itemName}\n`;
          csvContent += line;
        });
      });

      // 6. ダウンロード処理
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `sales_${date.replace(/-/g, '')}.csv`); // ファイル名
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (e) {
      console.error('CSV生成エラー: ', e);
      if (e.code === 'failed-precondition') {
        // ★インデックス作成が必要な場合の警告
        alert('集計に必要なインデックスがありません。\nブラウザの開発者ツール(F12)のコンソールを確認し、表示されたURLからインデックスを作成してください。');
      } else {
        alert('CSV生成エラーが発生しました: ' + e.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>売上データCSV出力 (管理画面)</h2>
      <p>※クライアントPCのブラウザで直接集計・生成します。</p>

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <button onClick={handleDownloadCSV} disabled={isLoading}>
        {isLoading ? 'ダウンロード準備中...' : `「${date}」のデータをCSVダウンロード`}
      </button>
    </div>
  );
}

export default AdminDashboard;
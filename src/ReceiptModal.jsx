import React from 'react';

// シンプルなレシート表示モーダル（物理プリンタ不要のオンラインワークフロー用）
export default function ReceiptModal({ order, onClose }) {
    if (!order) return null;

    const handleDownloadJSON = () => {
        const dataStr = JSON.stringify(order, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt_${order.serialNumber}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(JSON.stringify(order, null, 2));
            alert('レシートデータをクリップボードにコピーしました。');
        } catch (e) {
            console.error('コピーに失敗しました', e);
            alert('コピーに失敗しました。');
        }
    };

    return (
        <div style={overlayStyle}>
            <div style={modalStyle}>
                <h3>注文レシート</h3>
                <p>整理番号: <strong>{order.serialNumber}</strong></p>
                <div style={{ maxHeight: '40vh', overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={thStyle}>商品</th>
                                <th style={thStyle}>価格</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.items.map((it, i) => (
                                <tr key={i}>
                                    <td style={tdStyle}>{it.name}</td>
                                    <td style={tdStyle}>¥{it.price}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <h4>合計: ¥{order.totalPrice}</h4>

                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button onClick={handleCopy}>クリップボードにコピー</button>
                    <button onClick={handleDownloadJSON}>JSONでダウンロード</button>
                    <button onClick={onClose}>閉じる</button>
                </div>
            </div>
        </div>
    );
}

const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
};

const modalStyle = {
    background: '#fff',
    padding: 20,
    borderRadius: 6,
    width: '90%',
    maxWidth: 600,
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
};

const thStyle = { textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #ddd' };
const tdStyle = { padding: '6px 8px', borderBottom: '1px solid #eee' };

// src/utils/printer.js (仮)

// 注文データを受け取って、コンソールにログを出すだけのダミー関数
export const printDummyReceipt = (order) => {
  console.log("===== 印刷中（ダミー） =====");
  console.log(`整理番号: ${order.serialNumber}`);
  console.log("----------------------");
  order.items.forEach(item => {
    console.log(`${item.name} ... ￥${item.price}`);
  });
  console.log(`合計: ￥${order.totalPrice}`);
  console.log("========================");
};
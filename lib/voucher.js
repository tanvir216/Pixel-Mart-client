"use client";

import { formatPrice, formatDate } from "./utils";

// Printable payment voucher every paying user receives (no extra dependencies).
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isPaidOrder(order) {
  return order?.status === "paid" || order?.paymentStatus === "paid";
}

export function openVoucher(order, buyer) {
  const win = window.open("", "_blank");
  if (!win) {
    return false;
    return;
  }
  const buyerName = order.buyerName || buyer?.name || "PixelMart Buyer";
  const buyerEmail = order.buyerEmail || buyer?.email || "";
  const couponDiscount = Number(order.couponDiscount) || 0;
  const rows = (order.items || [])
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.name)}<div class="muted">by ${escapeHtml(item.sellerName || "PixelMart seller")}</div></td>
        <td class="right">${escapeHtml(formatPrice(item.price))}</td>
      </tr>`,
    )
    .join("");
  const couponRow =
    couponDiscount > 0 || order.couponCode
      ? `<tr><td>Coupon${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ""}</td><td class="right green">-${escapeHtml(formatPrice(couponDiscount))}</td></tr>`
      : "";
  win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>PixelMart Payment Voucher ${escapeHtml(order._id)}</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; color: #1e1b2e; margin: 40px; }
  h1 { color: #6d28d9; margin: 0 0 4px; font-size: 28px; }
  .muted { color: #6b7280; font-size: 13px; }
  .meta { margin: 24px 0; line-height: 1.7; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th, td { padding: 10px 8px; border-bottom: 1px solid #ede9fe; text-align: left; vertical-align: top; }
  th { color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
  .right { text-align: right; }
  .green { color: #059669; }
  .total td { border-bottom: none; border-top: 2px solid #6d28d9; font-size: 18px; font-weight: bold; color: #6d28d9; }
  button { margin-top: 28px; padding: 10px 22px; border: none; border-radius: 10px; background: #6d28d9; color: #fff; font-size: 15px; font-weight: bold; cursor: pointer; }
  @media print { button { display: none; } body { margin: 16px; } }
</style>
</head>
<body>
  <h1>PixelMart Payment Voucher</h1>
  <div style="display:inline-block;margin-top:8px;padding:4px 14px;border:2px solid #059669;border-radius:8px;color:#059669;font-weight:bold;letter-spacing:2px">PAID</div>
  <div class="muted">Digital product marketplace — thank you for your purchase.</div>
  <div class="meta">
    <div><strong>Voucher No:</strong> PM-${escapeHtml(String(order._id).slice(-8).toUpperCase())}</div>
    <div><strong>Order ID:</strong> ${escapeHtml(order._id)}</div>
    <div><strong>Date:</strong> ${escapeHtml(formatDate(order.createdAt))}</div>
    <div><strong>Buyer:</strong> ${escapeHtml(buyerName)}${buyerEmail ? ` (${escapeHtml(buyerEmail)})` : ""}</div>
    ${order.transactionId ? `<div><strong>Transaction ID:</strong> ${escapeHtml(order.transactionId)}</div>` : ""}
  </div>
  <table>
    <thead><tr><th>Product</th><th class="right">Price</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <table>
    <tbody>
      <tr><td>Subtotal</td><td class="right">${escapeHtml(formatPrice(order.subtotal))}</td></tr>
      <tr><td>Discount</td><td class="right green">-${escapeHtml(formatPrice(order.discount))}</td></tr>
      ${couponRow}
      <tr class="total"><td>Total Paid</td><td class="right">${escapeHtml(formatPrice(order.total))}</td></tr>
    </tbody>
  </table>
  <button onclick="window.print()">Print / Save as PDF</button>
</body>
</html>`);
  win.document.close();
  return true;
}

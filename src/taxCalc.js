// taxCalc.js — 適格請求書の消費税額等を計算する（正しい方法／間違えやすい方法の両方を実装して比較する）。
// ルール: 消費税額等に1円未満の端数が生じる場合、一の適格請求書につき、税率ごとに1回だけ端数処理する。
// 明細行ごとに消費税額を計算し、それを端数処理してから合計する方法は認められていない。
// 出典: 国税庁「消費税の仕入税額控除制度における適格請求書等保存方式に関するQ&A」索引
//       https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/qa_01.htm

function groupSubtotalsByRate(lines) {
  const subtotals = new Map(); // taxRate -> 対価の額の合計
  for (const line of lines) {
    const amount = line.unitPrice * line.quantity;
    subtotals.set(line.taxRate, (subtotals.get(line.taxRate) || 0) + amount);
  }
  return subtotals;
}

// 正しい方法: 税率ごとに対価の額を合計してから、税率ごとに1回だけ端数処理する。
function calcTaxCorrect(lines, { round = Math.round } = {}) {
  const subtotals = groupSubtotalsByRate(lines);
  return [...subtotals]
    .sort((a, b) => b[0] - a[0])
    .map(([taxRate, subtotal]) => ({ taxRate, subtotal, tax: round(subtotal * taxRate) }));
}

// 間違えやすい方法（NG）: 明細行ごとに消費税額を計算・端数処理してから、税率ごとに合計する。
// 直感的な実装（行ごとにROUNDを積み上げる）だが、国税庁のルールに反する。
function calcTaxPerLineWrong(lines, { round = Math.round } = {}) {
  const groups = new Map(); // taxRate -> { subtotal, tax }
  for (const line of lines) {
    const amount = line.unitPrice * line.quantity;
    const lineTax = round(amount * line.taxRate);
    const g = groups.get(line.taxRate) || { subtotal: 0, tax: 0 };
    g.subtotal += amount;
    g.tax += lineTax;
    groups.set(line.taxRate, g);
  }
  return [...groups]
    .sort((a, b) => b[0] - a[0])
    .map(([taxRate, g]) => ({ taxRate, subtotal: g.subtotal, tax: g.tax }));
}

function totalTax(rows) {
  return rows.reduce((sum, r) => sum + r.tax, 0);
}

module.exports = { calcTaxCorrect, calcTaxPerLineWrong, groupSubtotalsByRate, totalTax };

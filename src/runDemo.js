// runDemo.js — 外部依存なしで再現できるデモ。記載事項チェック → 税額計算（正しい方法／間違えやすい方法の比較）を実行する。
const { validateInvoice } = require('./validate');
const { calcTaxCorrect, calcTaxPerLineWrong, totalTax } = require('./taxCalc');
const sample = require('../fixtures/sample_invoice_mixed_rates.json');

function printValidation(label, invoice) {
  console.log(`## 記載事項チェック（${label}）`);
  const result = validateInvoice(invoice);
  if (result.ok) {
    console.log('- OK: 6要件のうち機械的に判定できる項目（①②③⑥）を満たしています');
  } else {
    for (const e of result.errors) console.log(`- NG: ${e}`);
  }
  console.log('');
}

function printTaxRows(label, rows) {
  console.log(`### ${label}`);
  console.log('| 税率 | 対価の額（税抜） | 消費税額等 |');
  console.log('|---|---|---|');
  for (const r of rows) {
    console.log(`| ${Math.round(r.taxRate * 100)}% | ${r.subtotal}円 | ${r.tax}円 |`);
  }
  console.log(`| **合計** |  | **${totalTax(rows)}円** |`);
  console.log('');
}

// 1. 正常な請求書の記載事項チェック
printValidation('正常な請求書', sample);

// 2. 記載事項が欠けている請求書（登録番号なし・軽減税率フラグ漏れ）の検出
const broken = {
  issuerName: 'サンプル商店（架空）',
  registrationNumber: '', // 登録番号が抜けている
  date: '2026-08-01',
  recipientName: 'サンプル取引先株式会社（架空）',
  lines: [
    { description: 'コーヒー豆 500g', unitPrice: 106, quantity: 1, taxRate: 0.08, isReducedRate: false }, // 軽減税率フラグ漏れ
  ],
};
printValidation('記載事項が欠けている請求書（意図的な不備サンプル）', broken);

// 3. 消費税額の計算: 正しい方法（税率ごとに1回だけ端数処理） vs 間違えやすい方法（明細行ごとに端数処理してから合計）
console.log('## 消費税額の計算（正しい方法 vs 間違えやすい方法）');
console.log('');
const correct = calcTaxCorrect(sample.lines);
const wrong = calcTaxPerLineWrong(sample.lines);
printTaxRows('正しい方法（税率ごとに対価の額を合計 → 税率ごとに1回だけ端数処理）', correct);
printTaxRows('間違えやすい方法（明細行ごとに端数処理してから合計・NG）', wrong);

const diff = totalTax(correct) - totalTax(wrong);
console.log(`結果: 2つの方法で合計消費税額が ${Math.abs(diff)}円 ずれる（正しい方法=${totalTax(correct)}円 / 間違えやすい方法=${totalTax(wrong)}円）。`);
console.log('明細行ごとにROUND関数を積み上げる実装は、一見自然だが国税庁の定めるルールに反し、税額を過少（または過大）に計算する。');

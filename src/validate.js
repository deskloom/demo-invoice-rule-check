// validate.js — 適格請求書の記載事項（6要件のうち①②③⑥＝計算不要で機械的に判定できる項目）を検証する。
// ④税率ごとに区分した対価の額及び適用税率 と ⑤税率ごとの消費税額等 は taxCalc.js の計算結果があれば自動的に満たされる。
// 出典: 国税庁「インボイス制度について」
//       https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/invoice_about.htm

function validateInvoice(invoice) {
  const errors = [];

  if (!invoice.issuerName || !invoice.registrationNumber) {
    errors.push('①発行事業者の氏名又は名称及び登録番号 が不足しています');
  }
  if (!invoice.date) {
    errors.push('②取引年月日 が不足しています');
  }
  if (!Array.isArray(invoice.lines) || invoice.lines.length === 0) {
    errors.push('③取引内容 が不足しています（明細が空です）');
  } else {
    for (const line of invoice.lines) {
      if (!line.description) {
        errors.push('③取引内容: 明細に品目名が無い行があります');
      }
      // 軽減税率(8%)対象品目は「軽減税率の対象品目である旨」を明示する必要がある。
      if (line.taxRate === 0.08 && !line.isReducedRate) {
        errors.push(`③取引内容: 「${line.description || '(無題)'}」は税率8%ですが、軽減税率対象品目である旨のフラグがありません`);
      }
    }
  }
  if (!invoice.recipientName) {
    errors.push('⑥書類の交付を受ける事業者の氏名又は名称 が不足しています');
  }

  return { ok: errors.length === 0, errors };
}

module.exports = { validateInvoice };

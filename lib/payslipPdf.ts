/**
 * 薪資單 PDF 下載（純前端、零套件）。
 *
 * 做法：用 canvas 以系統字型直接畫薪資單（中文/印尼文/越南文不缺字、
 * 不必內嵌字型），轉 JPEG 後包進手寫的最小 PDF（單頁 A4、影像 XObject）。
 * 不用 jspdf+html2canvas（合計 500KB+），首屏體積零增加，
 * 資料不上傳，姓名金額不離開裝置。
 */

import {
  PAYSLIP_LABELS,
  formatMonthLabel,
  type PaymentMethod,
  type PayslipLanguage,
  type PayslipResult,
} from "@/lib/caregiverPayslip";

export interface PayslipPdfData {
  monthValue: string;
  name: string;
  employerName: string;
  language: PayslipLanguage;
  paymentMethod: PaymentMethod;
  result: PayslipResult;
}

const FONT_STACK =
  '"Noto Sans TC","PingFang TC","Microsoft JhengHei","Heiti TC",sans-serif';

function money(n: number): string {
  return `$${n.toLocaleString()}`;
}

/** 依字寬折行（頁尾雙語小字用） */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  let current = "";
  // 有空格的語言（英/菲/印尼）以單字折行，不切斷單字；中泰逐字折
  const units = text.includes(" ") ? text.split(/(?<= )/) : [...text];
  for (const ch of units) {
    if (ctx.measureText(current + ch).width > maxWidth && current) {
      lines.push(current);
      current = ch.trimStart();
    } else {
      current += ch;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * 把薪資單畫到 canvas（寬 1240px，約 A4 150dpi）。
 * 回傳實際高度，呼叫端先用 estimatePayslipCanvasHeight 設定 canvas 尺寸。
 */
export function estimatePayslipCanvasHeight(data: PayslipPdfData): number {
  const rows =
    data.result.earnings.length +
    1 + // 應領合計
    data.result.deductions.length +
    (data.result.deductions.length > 0 ? 1 : 0);
  // 標題區 230 + 每列 92 + 實領 150 + 給付方式 70 + 簽收 190 + 頁尾 150 + 上下留白
  return 230 + rows * 92 + 150 + 70 + 190 + 170 + 120;
}

export function drawPayslipCanvas(
  canvas: HTMLCanvasElement,
  data: PayslipPdfData,
): void {
  const W = 1240;
  const H = estimatePayslipCanvasHeight(data);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 2d context unavailable");
  const labels = PAYSLIP_LABELS;
  const lang = data.language;
  const pad = 90;
  const right = W - pad;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "alphabetic";

  // 標題
  ctx.textAlign = "center";
  ctx.font = `700 52px ${FONT_STACK}`;
  ctx.fillText(`${labels.title.zh}  ${labels.title[lang]}`, W / 2, pad + 52);
  const meta = [
    `${labels.month.zh} ${labels.month[lang]}：${formatMonthLabel(data.monthValue)}`,
  ];
  if (data.name.trim())
    meta.push(`${labels.name.zh} ${labels.name[lang]}：${data.name.trim()}`);
  if (data.employerName.trim())
    meta.push(
      `${labels.employer.zh} ${labels.employer[lang]}：${data.employerName.trim()}`,
    );
  // meta 列太長（泰文/菲律賓文＋姓名雇主）時自動縮字，不裁邊
  const metaText = meta.join("　|　");
  let metaSize = 32;
  ctx.font = `400 ${metaSize}px ${FONT_STACK}`;
  while (ctx.measureText(metaText).width > W - pad * 2 && metaSize > 20) {
    metaSize -= 2;
    ctx.font = `400 ${metaSize}px ${FONT_STACK}`;
  }
  ctx.fillText(metaText, W / 2, pad + 112);
  ctx.fillRect(pad, pad + 140, W - pad * 2, 4);

  // 明細列
  let y = pad + 140;
  const row = (
    zh: string,
    foreign: string,
    amount: string,
    bold: boolean,
  ) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#111111";
    ctx.font = `${bold ? 700 : 400} 34px ${FONT_STACK}`;
    ctx.fillText(zh, pad, y + 48);
    ctx.fillStyle = "#555555";
    ctx.font = `400 27px ${FONT_STACK}`;
    ctx.fillText(foreign, pad, y + 84);
    ctx.textAlign = "right";
    ctx.fillStyle = "#111111";
    ctx.font = `${bold ? 700 : 600} 36px ${FONT_STACK}`;
    ctx.fillText(amount, right, y + 58);
    y += 92;
    ctx.fillStyle = "#dddddd";
    ctx.fillRect(pad, y, W - pad * 2, 2);
  };

  for (const l of data.result.earnings) {
    row(
      l.labelZh,
      l.detail ? `${l.labelForeign}（${l.detail}）` : l.labelForeign,
      money(l.amount),
      false,
    );
  }
  row(
    labels.grossPay.zh,
    labels.grossPay[lang],
    money(data.result.grossPay),
    true,
  );
  for (const l of data.result.deductions) {
    row(l.labelZh, l.labelForeign, `−${money(l.amount)}`, false);
  }
  if (data.result.deductions.length > 0) {
    row(
      labels.totalDeductions.zh,
      labels.totalDeductions[lang],
      `−${money(data.result.totalDeductions)}`,
      true,
    );
  }

  // 實領
  y += 30;
  ctx.textAlign = "left";
  ctx.fillStyle = "#111111";
  ctx.font = `700 38px ${FONT_STACK}`;
  ctx.fillText(labels.netPay.zh, pad, y + 52);
  ctx.fillStyle = "#555555";
  ctx.font = `400 28px ${FONT_STACK}`;
  ctx.fillText(labels.netPay[lang], pad, y + 92);
  ctx.textAlign = "right";
  ctx.fillStyle = "#0f766e";
  ctx.font = `700 88px ${FONT_STACK}`;
  ctx.fillText(money(data.result.netPay), right, y + 88);
  y += 150;

  // 工資給付方式
  const methodKey = data.paymentMethod === "bank" ? "bankTransfer" : "cash";
  ctx.textAlign = "left";
  ctx.fillStyle = "#111111";
  ctx.font = `400 32px ${FONT_STACK}`;
  ctx.fillText(
    `${labels.paymentMethod.zh} ${labels.paymentMethod[lang]}：${labels[methodKey].zh} ${labels[methodKey][lang]}`,
    pad,
    y + 44,
  );
  y += 70;

  // 簽收 / 日期
  y += 40;
  const colW = (W - pad * 2 - 60) / 2;
  ctx.font = `400 32px ${FONT_STACK}`;
  ctx.fillText(`${labels.signature.zh} ${labels.signature[lang]}：`, pad, y + 36);
  ctx.fillText(
    `${labels.date.zh} ${labels.date[lang]}：`,
    pad + colW + 60,
    y + 36,
  );
  ctx.fillStyle = "#111111";
  ctx.fillRect(pad, y + 130, colW, 3);
  ctx.fillRect(pad + colW + 60, y + 130, colW, 3);
  y += 190;

  // 頁尾保存五年
  ctx.fillStyle = "#555555";
  ctx.font = `400 26px ${FONT_STACK}`;
  const noteLines = [
    ...wrapText(ctx, labels.retentionNote.zh, W - pad * 2),
    ...wrapText(ctx, labels.retentionNote[lang], W - pad * 2),
  ];
  noteLines.forEach((line, i) => {
    ctx.fillText(line, pad, y + 40 + i * 38);
  });
}

/**
 * 最小 PDF 包裝：單頁 A4（595×842pt），JPEG 影像等比置中留邊。
 * 純函式，可單元測試；jpegBytes 為 canvas 產出的 JPEG 位元組。
 */
export function buildPdfFromJpeg(
  jpegBytes: Uint8Array,
  imageWidth: number,
  imageHeight: number,
): Uint8Array {
  const pageW = 595;
  const pageH = 842;
  const margin = 36;
  const scale = Math.min(
    (pageW - margin * 2) / imageWidth,
    (pageH - margin * 2) / imageHeight,
  );
  const drawW = Math.round(imageWidth * scale);
  const drawH = Math.round(imageHeight * scale);
  const x = Math.round((pageW - drawW) / 2);
  const y = Math.round((pageH - drawH) / 2);

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (data: Uint8Array | string) => {
    // PDF 結構字串全為 ASCII，手動編碼免 TextEncoder 相容問題
    const bytes =
      typeof data === "string"
        ? Uint8Array.from(data, (c) => c.charCodeAt(0) & 0xff)
        : data;
    chunks.push(bytes);
    length += bytes.length;
  };
  const obj = (num: number, body: () => void) => {
    offsets[num] = length;
    push(`${num} 0 obj\n`);
    body();
    push("\nendobj\n");
  };

  push("%PDF-1.4\n");
  obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  obj(3, () =>
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] ` +
        `/Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>`,
    ),
  );
  obj(4, () => {
    push(
      `<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode ` +
        `/Length ${jpegBytes.length} >>\nstream\n`,
    );
    push(jpegBytes);
    push("\nendstream");
  });
  const content = `q ${drawW} 0 0 ${drawH} ${x} ${y} cm /Im1 Do Q`;
  obj(5, () =>
    push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`),
  );

  const xrefPos = length;
  push("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) {
    push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

  const out = new Uint8Array(length);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

/** 產生並觸發下載 payslip-YYYY-MM.pdf */
export async function downloadPayslipPdf(data: PayslipPdfData): Promise<void> {
  const canvas = document.createElement("canvas");
  drawPayslipCanvas(canvas, data);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92),
  );
  if (!blob) throw new Error("canvas toBlob failed");
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  const pdf = buildPdfFromJpeg(jpeg, canvas.width, canvas.height);
  const url = URL.createObjectURL(
    new Blob([pdf.buffer as ArrayBuffer], { type: "application/pdf" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `payslip-${data.monthValue}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ===== 雇主文件包通用 PDF（休假紀錄／結算單／年度紀錄） ===== */

import type { EmployerDoc } from "@/lib/employerDocs";
import { PAYSLIP_LABELS as DOC_SIGN_LABELS } from "@/lib/caregiverPayslip";

export function drawEmployerDocCanvas(
  canvas: HTMLCanvasElement,
  doc: EmployerDoc,
  language: PayslipLanguage,
): void {
  const W = 1240;
  const rowH = 92;
  const H = 230 + doc.rows.length * rowH + (doc.totalValue ? 150 : 40) + 190 + 170 + 120;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 2d context unavailable");
  const pad = 90;
  const right = W - pad;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  let titleSize = 52;
  ctx.font = `700 ${titleSize}px ${FONT_STACK}`;
  const title = `${doc.titleZh}  ${doc.titleForeign}`;
  while (ctx.measureText(title).width > W - pad * 2 && titleSize > 30) {
    titleSize -= 2;
    ctx.font = `700 ${titleSize}px ${FONT_STACK}`;
  }
  ctx.fillText(title, W / 2, pad + 52);
  if (doc.meta) {
    let metaSize = 32;
    ctx.font = `400 ${metaSize}px ${FONT_STACK}`;
    while (ctx.measureText(doc.meta).width > W - pad * 2 && metaSize > 20) {
      metaSize -= 2;
      ctx.font = `400 ${metaSize}px ${FONT_STACK}`;
    }
    ctx.fillText(doc.meta, W / 2, pad + 112);
  }
  ctx.fillRect(pad, pad + 140, W - pad * 2, 4);
  let y = pad + 140;
  for (const r of doc.rows) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#111111";
    ctx.font = `${r.bold ? 700 : 400} 34px ${FONT_STACK}`;
    ctx.fillText(r.zh, pad, y + 48);
    ctx.fillStyle = "#555555";
    let subSize = 27;
    ctx.font = `400 ${subSize}px ${FONT_STACK}`;
    while (ctx.measureText(r.foreign).width > W - pad * 2 - 320 && subSize > 18) {
      subSize -= 1;
      ctx.font = `400 ${subSize}px ${FONT_STACK}`;
    }
    ctx.fillText(r.foreign, pad, y + 84);
    ctx.textAlign = "right";
    ctx.fillStyle = "#111111";
    ctx.font = `${r.bold ? 700 : 600} 34px ${FONT_STACK}`;
    ctx.fillText(r.value, right, y + 58);
    y += rowH;
    ctx.fillStyle = "#dddddd";
    ctx.fillRect(pad, y, W - pad * 2, 2);
  }
  if (doc.totalValue) {
    y += 30;
    ctx.textAlign = "left";
    ctx.fillStyle = "#111111";
    ctx.font = `700 38px ${FONT_STACK}`;
    ctx.fillText(doc.totalLabelZh, pad, y + 52);
    ctx.fillStyle = "#555555";
    ctx.font = `400 28px ${FONT_STACK}`;
    ctx.fillText(doc.totalLabelForeign, pad, y + 92);
    ctx.textAlign = "right";
    ctx.fillStyle = "#0f766e";
    ctx.font = `700 80px ${FONT_STACK}`;
    ctx.fillText(doc.totalValue, right, y + 88);
    y += 150;
  } else {
    y += 40;
  }
  y += 40;
  const colW = (W - pad * 2 - 60) / 2;
  ctx.textAlign = "left";
  ctx.fillStyle = "#111111";
  ctx.font = `400 32px ${FONT_STACK}`;
  ctx.fillText(`${DOC_SIGN_LABELS.signature.zh} ${DOC_SIGN_LABELS.signature[language]}：`, pad, y + 36);
  ctx.fillText(`${DOC_SIGN_LABELS.date.zh} ${DOC_SIGN_LABELS.date[language]}：`, pad + colW + 60, y + 36);
  ctx.fillRect(pad, y + 130, colW, 3);
  ctx.fillRect(pad + colW + 60, y + 130, colW, 3);
  y += 190;
  ctx.fillStyle = "#555555";
  ctx.font = `400 26px ${FONT_STACK}`;
  const noteLines = [
    ...wrapText(ctx, doc.noteZh, W - pad * 2),
    ...wrapText(ctx, doc.noteForeign, W - pad * 2),
  ];
  noteLines.forEach((line, i) => ctx.fillText(line, pad, y + 40 + i * 38));
}

export async function downloadEmployerDocPdf(
  doc: EmployerDoc,
  language: PayslipLanguage,
  filename: string,
): Promise<void> {
  const canvas = document.createElement("canvas");
  drawEmployerDocCanvas(canvas, doc, language);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92),
  );
  if (!blob) throw new Error("canvas toBlob failed");
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  const pdf = buildPdfFromJpeg(jpeg, canvas.width, canvas.height);
  const url = URL.createObjectURL(
    new Blob([pdf.buffer as ArrayBuffer], { type: "application/pdf" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
